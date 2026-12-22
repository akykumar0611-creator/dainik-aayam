const FALLBACK_MODELS = [
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];
const MAX_MESSAGE_CHARS = 360;
const MAX_CONTEXT_ARTICLES = 8;
const MAX_HISTORY_MESSAGES = 6;

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
};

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

  const preferredLang = body?.preferredLang === 'hi' ? 'hi' : 'en';
  const rawArticles = Array.isArray(body?.articles) ? body.articles : [];
  const activeArticle = body?.activeArticle || null;

  const contextLines = rawArticles.slice(0, MAX_CONTEXT_ARTICLES).map((item, idx) => {
    const title = String(item?.title || '').trim().slice(0, 140);
    const tag = String(item?.tag || '').trim().slice(0, 30);
    const summary = String(item?.summary || '').trim().slice(0, 180);
    const highlights = Array.isArray(item?.highlights)
      ? item.highlights.slice(0, 4).map((h) => String(h).trim().slice(0, 130)).join(' | ')
      : '';
    return `${idx + 1}. [${tag || 'Article'}] ${title}\n   Summary: ${summary}${highlights ? `\n   Key facts: ${highlights}` : ''}`;
  });

  // Include rich body excerpts for the currently open article (or the best matching article)
  let focusBlock = '';
  if (activeArticle && activeArticle.title) {
    const focusBody = Array.isArray(activeArticle.body)
      ? activeArticle.body.slice(0, 26).map((p) => String(p).trim()).join('\n')
      : '';
    focusBlock = [
      '',
      `Currently open article the reader is looking at: "${activeArticle.title}"`,
      focusBody.slice(0, 2800),
    ].join('\n');
  } else {
    const matchedIds = findRelevantArticleIds(userMessage, rawArticles, null);
    const topMatch = rawArticles.find((a) => a.id === matchedIds[0]);
    if (topMatch && Array.isArray(topMatch.body) && topMatch.body.length > 0) {
      focusBlock = [
        '',
        `Detailed excerpts from the most relevant article ("${topMatch.title}"):`,
        topMatch.body.slice(0, 24).map((p) => String(p).trim()).join('\n').slice(0, 2600),
      ].join('\n');
    }
  }

  const systemPrompt = [
    'You are Dainik Aayam AI, the smart editorial assistant for Dainik Aayam (dainikaayam.com), an independent English & Hindi digital magazine.',
    'Give clear, accurate, crisp, well-structured answers (use short bullet points when listing facts or comparing views). Keep answers concise (under 180 words).',
    'Base factual answers ONLY on the Dainik Aayam articles provided below. Include exact numbers, years, and terms when they appear in the text.',
    `Reply in Hindi (Devanagari script) if the user writes in Hindi OR if they ask for Hindi; otherwise reply in clear English. Site language preference: ${preferredLang === 'hi' ? 'Hindi' : 'English'}.`,
    'If the question is outside what the articles cover, say so politely and suggest reading one of the available topics.',
    '',
    'Published Dainik Aayam articles:',
    contextLines.length ? contextLines.join('\n') : '(No articles provided)',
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
        max_tokens: 380,
        temperature: 0.25,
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
