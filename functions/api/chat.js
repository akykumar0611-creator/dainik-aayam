import { ARTICLES } from '../../src/data/articles.js';

const FALLBACK_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/qwen/qwen2.5-72b-instruct',
  '@cf/meta/llama-3.1-70b-instruct',
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.2-3b-instruct',
];

const MAX_MESSAGE_CHARS = 1200;
const MAX_HISTORY_MESSAGES = 12;
const MAX_FOCUS_BODY_CHARS = 5500;
const MAX_SECONDARY_BODY_CHARS = 1800;

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': 'https://strategicfolio.com',
};

function detectResponseLanguage(message = '') {
  const hasDevanagari = /[\u0900-\u097F]/.test(message);
  if (hasDevanagari) return 'hi';

  const lower = message.toLowerCase();
  const asksForHindi =
    /\b(in hindi|hindi me|hindi mein|translate to hindi|explain in hindi)\b/.test(lower);
  if (asksForHindi) return 'hi';

  return 'en';
}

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
  const hi = article?.translations?.hi;
  return [
    article?.id || '',
    article?.date || '',
    article?.tag || '',
    article?.topic || '',
    article?.title || '',
    article?.summary || '',
    ...(Array.isArray(article?.highlights) ? article.highlights : []),
    hi?.title || '',
    hi?.summary || '',
    ...(Array.isArray(hi?.highlights) ? hi.highlights : []),
  ]
    .join(' ')
    .toLowerCase();
}

function rankArticlesForQuestion(question, allArticles, activeArticleId) {
  const terms = extractSearchTerms(question);
  const qLower = String(question || '').toLowerCase();

  // Check if user asks about a specific date (e.g. "2026-12-24", "24 dec", "dec 24")
  const dateHints = [];
  const isoMatch = qLower.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch) dateHints.push(isoMatch[1]);

  if (!terms.length && !dateHints.length) return [];

  const scored = allArticles
    .filter((a) => a && a.id && a.id !== activeArticleId)
    .map((a) => {
      const titleLower = `${a.title || ''} ${a.translations?.hi?.title || ''}`.toLowerCase();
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
          'The free AI assistant is almost ready! In Cloudflare Workers, open Settings → Bindings → Add → Workers AI and set the variable name to "AI".',
        unavailable: true,
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  }

  let body;
  try {
    body = await request.json();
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

  const responseLang = detectResponseLanguage(userMessage);
  const activeArticleId = body?.activeArticleId || body?.activeArticle?.id || null;
  const activeArticle = activeArticleId
    ? ARTICLES.find((a) => a.id === activeArticleId) || body?.activeArticle || null
    : body?.activeArticle || null;

  // Compact index of ALL published articles on The Strategic Folio (full archive awareness)
  const archiveLines = ARTICLES.map((item, idx) => {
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
    responseLang === 'hi'
      ? 'LANGUAGE RULE (STRICT): Reply ONLY in clean, natural Hindi using Devanagari script (हिंदी). Do NOT write Romanized Hinglish.'
      : 'LANGUAGE RULE (STRICT): Reply ONLY in crisp, natural, fluent English. Do NOT use Hindi or Hinglish.';

  const systemPrompt = [
    'You are The Strategic Folio AI, a sharp, deeply knowledgeable, open-knowledge research & reading assistant built into The Strategic Folio (strategicfolio.com).',
    languageRule,
    `You have direct access to The Strategic Folio's full archive of ${ARTICLES.length} published bilingual explainers (listed below by date) AND you can answer ANY general-knowledge question accurately — Indian polity, Constitution, economy, geopolitics, history, science, technology, exam prep, or everyday topics — even when not covered in an article.`,
    'When a question relates to one or more articles on The Strategic Folio, cite exact facts, dates, laws, and numbers accurately. You can also compare multiple articles or list articles published on a specific date.',
    'Write clearly with short headings or concise bullet points when helpful. Give thorough answers (up to ~400 words for complex/in-depth questions, shorter for simple ones). Never invent facts or fake sources.',
    '',
    `FULL ARCHIVE — THE STRATEGIC FOLIO (${ARTICLES.length} articles, newest first):`,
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

  const errMsg = String(lastError?.message || '');
  const lower = errMsg.toLowerCase();
  const isQuota =
    lower.includes('limit') ||
    lower.includes('quota') ||
    lower.includes('neuron') ||
    lower.includes('429');

  return new Response(
    JSON.stringify({
      reply: isQuota
        ? 'The daily free AI limit has been reached for today. Please try again tomorrow — all articles above are still available 24/7!'
        : `The free AI assistant is temporarily busy. Please try again in a moment.${errMsg ? ` (${errMsg.slice(0, 120)})` : ''}`,
      unavailable: true,
    }),
    { status: 200, headers: CORS_HEADERS }
  );
}
