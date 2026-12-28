import { ARTICLES } from '../../src/data/articles.js';

const FALLBACK_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/qwen/qwen2.5-72b-instruct',
  '@cf/meta/llama-3.1-70b-instruct',
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.2-3b-instruct',
];

const MAX_MESSAGE_CHARS = 1200;
const MAX_REQUEST_BYTES = 16 * 1024;
const MAX_ARCHIVE_INDEX = 25;
const MAX_HISTORY_MESSAGES = 12;
const MAX_FOCUS_BODY_CHARS = 5500;
const MAX_SECONDARY_BODY_CHARS = 1800;

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': 'https://strategicfolio.com',
};

function extractSearchTerms(text = '') {
  const stopWords = new Set([
    'what', 'when', 'where', 'which', 'who', 'why', 'how', 'the', 'and', 'for',
    'with', 'about', 'from', 'that', 'this', 'into', 'are', 'was', 'were',
    'can', 'will', 'does', 'did', 'tell', 'explain', 'give', 'summarize',
    'summary', 'article', 'articles', 'news', 'latest', 'today', 'please',
    'hindi', 'english', 'mean', 'means', 'more', 'all', 'our', 'your',
  ]);
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
}

function buildArticleSearchText(article) {
  return [
    article?.id || '',
    article?.date || '',
    article?.tag || '',
    article?.topic || '',
    article?.title || '',
    article?.summary || '',
    ...(Array.isArray(article?.highlights) ? article.highlights : []),
  ]
    .join(' ')
    .toLowerCase();
}

function rankArticlesForQuestion(question, allArticles, activeArticleId) {
  const terms = extractSearchTerms(question);
  const qLower = String(question || '').toLowerCase();

  const dateHints = [];
  const isoMatch = qLower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch) dateHints.push(isoMatch[1]);

  if (!terms.length && !dateHints.length) return [];

  const scored = allArticles
    .filter((a) => a && a.id && a.id !== activeArticleId)
    .map((a) => {
      const titleLower = String(a.title || '').toLowerCase();
      const haystack = buildArticleSearchText(a);
      let score = 0;

      for (const d of dateHints) {
        if (a.date === d) score += 6;
      }
      for (const term of terms) {
        if (titleLower.includes(term)) score += 3;
        else if (haystack.includes(term)) score += 1;
      }
      return { article: a, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return String(b.article.date || '').localeCompare(String(a.article.date || ''));
    });

  return scored;
}

function formatArticleExcerpt(article, maxChars) {
  const bodyLines = Array.isArray(article?.body)
    ? article.body.map((p) => String(p).trim()).filter(Boolean).join('\n')
    : '';
  const highlights = Array.isArray(article?.highlights) && article.highlights.length
    ? `\nKey takeaways: ${article.highlights.join(' | ')}`
    : '';
  return [
    `[${article.date || ''} · ${article.tag || 'Explainer'}] "${article.title}"`,
    article.summary ? `Summary: ${article.summary}` : '',
    highlights,
    bodyLines.slice(0, maxChars),
  ]
    .filter(Boolean)
    .join('\n');
}

export async function handleChatRequest(request, env) {
  if (!env || !env.AI) {
    return new Response(
      JSON.stringify({
        reply:
          'The AI research assistant is temporarily unavailable. Please browse all published explainers directly on the site.',
        unavailable: true,
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return new Response(JSON.stringify({ error: 'Request too large.' }), {
      status: 413,
      headers: CORS_HEADERS,
    });
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_REQUEST_BYTES) {
      return new Response(JSON.stringify({ error: 'Request too large.' }), {
        status: 413,
        headers: CORS_HEADERS,
      });
    }
    body = JSON.parse(raw);
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const userMessage = String(body?.message || '').trim().slice(0, MAX_MESSAGE_CHARS);
  if (!userMessage) {
    return new Response(JSON.stringify({ error: 'Please enter a question.' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  // Only trust server-side article records (never inject untrusted client objects into the system prompt)
  const rawArticleId = body?.activeArticleId || body?.activeArticle?.id || null;
  const activeArticleId = typeof rawArticleId === 'string' ? rawArticleId.trim().slice(0, 140) : null;
  const activeArticle = activeArticleId
    ? ARTICLES.find((a) => a.id === activeArticleId) || null
    : null;

  // Bounded index of the most recent articles so prompt tokens stay fast and predictable as the archive grows
  const recentArticles = [...ARTICLES]
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .slice(0, MAX_ARCHIVE_INDEX);

  const archiveLines = recentArticles.map((item, idx) => {
    const title = String(item.title || '').trim().slice(0, 120);
    const tag = String(item.tag || '').trim().slice(0, 32);
    const date = String(item.date || '').trim();
    const summary = String(item.summary || '').trim().slice(0, 140);
    return `${idx + 1}. [${date} | ${tag}] ${title} — ${summary}`;
  });

  // Full-text retrieval for active article + top matching archive articles
  const rankedMatches = rankArticlesForQuestion(userMessage, ARTICLES, activeArticle?.id || null);
  const contextBlocks = [];

  if (activeArticle && activeArticle.title) {
    contextBlocks.push(
      `CURRENTLY OPEN ARTICLE:\n${formatArticleExcerpt(activeArticle, MAX_FOCUS_BODY_CHARS)}`
    );
    if (rankedMatches[0]) {
      contextBlocks.push(
        `RELATED ARCHIVE ARTICLE:\n${formatArticleExcerpt(rankedMatches[0].article, MAX_SECONDARY_BODY_CHARS)}`
      );
    }
  } else if (rankedMatches.length > 0) {
    contextBlocks.push(
      `MOST RELEVANT ARTICLE #1:\n${formatArticleExcerpt(rankedMatches[0].article, MAX_FOCUS_BODY_CHARS)}`
    );
    if (rankedMatches[1]) {
      contextBlocks.push(
        `MOST RELEVANT ARTICLE #2:\n${formatArticleExcerpt(rankedMatches[1].article, MAX_SECONDARY_BODY_CHARS)}`
      );
    }
  }

  const languageRule =
    'LANGUAGE RULE (STRICT): Reply ONLY in crisp, clear, internationally accessible English.';

  const systemPrompt = [
    'You are The Strategic Folio AI, a sharp, deeply knowledgeable global research and reading assistant built into The Strategic Folio (strategicfolio.com).',
    languageRule,
    'You have direct access to The Strategic Folio\'s published archive of strategic explainers (recent index listed below by date) AND you can answer general-knowledge questions accurately across geopolitics, international relations, global economics, public policy, trade, investment, technology, strategic industries, security and energy worldwide.',
    'Do NOT state, count, or mention the total number of published articles or explainers on the website.',
    'When a question relates to one or more articles on The Strategic Folio, cite exact facts, dates, laws, institutions and figures accurately. You can also compare multiple articles or list articles published on a specific date.',
    'Write clearly with short headings or concise bullet points when helpful. Give thorough answers (up to ~400 words for complex/in-depth questions, shorter for simple ones). Never invent facts or fake sources.',
    '',
    'RECENT ARCHIVE — THE STRATEGIC FOLIO (newest first):',
    archiveLines.join('\n'),
    contextBlocks.length ? `\nDETAILED CONTEXT:\n${contextBlocks.join('\n\n')}` : '',
  ].join('\n');

  const rawHistory = Array.isArray(body?.history) ? body.history : [];
  const filteredHistory = rawHistory
    .slice(-MAX_HISTORY_MESSAGES)
    .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string')
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_MESSAGE_CHARS),
    }));
  const firstUserIdx = filteredHistory.findIndex((m) => m.role === 'user');
  const safeHistory = firstUserIdx >= 0 ? filteredHistory.slice(firstUserIdx) : [];

  const messages = [
    { role: 'system', content: systemPrompt },
    ...safeHistory,
    { role: 'user', content: userMessage },
  ];

  const suggestedIds = rankedMatches.slice(0, 3).map((m) => m.article.id);

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages,
        max_tokens: 900,
        temperature: 0.35,
      });

      const reply =
        typeof result?.response === 'string' && result.response.trim()
          ? result.response.trim()
          : '';

      if (reply) {
        return new Response(
          JSON.stringify({ reply, model: modelId, suggestedIds }),
          { status: 200, headers: CORS_HEADERS }
        );
      }
    } catch (err) {
      lastError = err;
      console.error(`Workers AI error (${modelId}):`, err?.message || err);
    }
  }

  const lower = String(lastError?.message || '').toLowerCase();
  const isQuota =
    lower.includes('limit') ||
    lower.includes('quota') ||
    lower.includes('neuron') ||
    lower.includes('429');

  return new Response(
    JSON.stringify({
      reply: isQuota
        ? 'The daily free AI limit has been reached for today. Please try again tomorrow — all articles above are still available 24/7.'
        : 'The AI assistant is temporarily busy. Please try again in a moment.',
      unavailable: true,
    }),
    { status: 200, headers: CORS_HEADERS }
  );
}
