const FALLBACK_MODELS = [
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];
const MAX_MESSAGE_CHARS = 400;
const MAX_CONTEXT_ARTICLES = 8;
const MAX_HISTORY_MESSAGES = 6;

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': 'https://dainikaayam.com',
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
  return String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function findRelevantArticleIds(question, articles, activeArticleId) {
  const terms = extractSearchTerms(question);
  if (!terms.length || !Array.isArray(articles)) return [];

  const scored = articles
    .filter((a) => a && a.id && a.id !== activeArticleId)
    .map((a) => {
      const haystack = `${a.title || ''} ${a.tag || ''} ${a.summary || ''} ${(a.highlights || []).join(' ')}`.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (haystack.includes(term)) score += 1;
      }
      return { id: a.id, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  return scored.map((s) => s.id);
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
  const rawArticles = Array.isArray(body?.articles) ? body.articles : [];
  const activeArticle = body?.activeArticle || null;

  const contextLines = rawArticles.slice(0, MAX_CONTEXT_ARTICLES).map((item, idx) => {
    const title = String(item?.title || '').trim().slice(0, 140);
    const tag = String(item?.tag || '').trim().slice(0, 30);
    const summary = String(item?.summary || '').trim().slice(0, 160);
    const highlights = Array.isArray(item?.highlights)
      ? item.highlights.slice(0, 4).map((h) => String(h).trim().slice(0, 120)).join(' | ')
      : '';
    return `${idx + 1}. [${tag || 'Article'}] ${title} — ${summary}${highlights ? ` (Key facts: ${highlights})` : ''}`;
  });

  // Only inject detailed body excerpts when relevant to the user's question or currently open article
  let focusBlock = '';
  if (activeArticle && activeArticle.title) {
    const focusBody = Array.isArray(activeArticle.body)
      ? activeArticle.body.slice(0, 26).map((p) => String(p).trim()).join('\n')
      : '';
    focusBlock = [
      '',
      `The reader currently has this article open: "${activeArticle.title}"`,
      focusBody.slice(0, 2800),
    ].join('\n');
  } else {
    const matchedIds = findRelevantArticleIds(userMessage, rawArticles, null);
    const topMatch = rawArticles.find((a) => a.id === matchedIds[0]);
    if (topMatch && Array.isArray(topMatch.body) && topMatch.body.length > 0) {
      focusBlock = [
        '',
        `Most relevant published article ("${topMatch.title}"):`,
        topMatch.body.slice(0, 24).map((p) => String(p).trim()).join('\n').slice(0, 2600),
      ].join('\n');
    }
  }

  const languageRule =
    responseLang === 'hi'
      ? 'LANGUAGE RULE (STRICT): Reply ONLY in clean, natural Hindi using Devanagari script (हिंदी). Do NOT write Romanized Hinglish.'
      : 'LANGUAGE RULE (STRICT): Reply ONLY in crisp, natural, fluent English. Do NOT use Hindi or Hinglish.';

  const systemPrompt = [
    'You are Dainik Aayam AI, a sharp, knowledgeable, open-knowledge AI assistant built into Dainik Aayam (dainikaayam.com).',
    languageRule,
    'You can answer ANY question clearly and intelligently — including general knowledge, Indian polity, history, economy, science, technology, exam prep, explanations, and everyday topics — even if Dainik Aayam has not published an article on it yet.',
    'When a question relates to one of the Dainik Aayam articles listed below, weave in its exact facts, numbers, and years accurately.',
    'Be concise, articulate, well-structured (use short bullets when helpful), and honest if something requires checking real-time breaking news.',
    'Keep most answers under 200 words unless the user asks for a detailed explanation.',
    '',
    'Dainik Aayam published articles (for reference):',
    contextLines.length ? contextLines.join('\n') : '(None)',
    focusBlock,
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

  // Only show suggested article links when the question actually overlaps strongly with an article
  const suggestedIds = findRelevantArticleIds(
    userMessage,
    rawArticles,
    activeArticle?.id || null
  );

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages,
        max_tokens: 420,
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
