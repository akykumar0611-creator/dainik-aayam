const FALLBACK_MODELS = [
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];
const MAX_MESSAGE_CHARS = 300;
const MAX_CONTEXT_ARTICLES = 14;
const MAX_HISTORY_MESSAGES = 4;

export async function handleChatRequest(request, env) {
  if (!env || !env.AI) {
    return new Response(
      JSON.stringify({
        reply:
          'The free AI assistant is almost ready! In Cloudflare Workers, open Settings → Bindings → Add → Workers AI and set the variable name to "AI".',
        unavailable: true,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request' }), {
      status: 400,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  const userMessage = String(body?.message || '').trim().slice(0, MAX_MESSAGE_CHARS);
  if (!userMessage) {
    return new Response(JSON.stringify({ error: 'Please enter a question.' }), {
      status: 400,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  const edition = body?.edition === 'en' ? 'Global English' : 'Hindi';
  const category = String(body?.category || 'Top News').slice(0, 40);
  const rawArticles = Array.isArray(body?.articles) ? body.articles : [];
  const contextLines = rawArticles.slice(0, MAX_CONTEXT_ARTICLES).map((item, idx) => {
    const title = String(item?.title || '').trim().slice(0, 140);
    const source = String(item?.source || '').trim().slice(0, 40);
    const sourceCount = Number(item?.sourceCount || 1);
    const countNote = sourceCount > 1 ? ` (${sourceCount} sources)` : '';
    const summary = String(item?.summary || '').trim().slice(0, 120);
    return `${idx + 1}. [${source}${countNote}] ${title}${summary ? ` — ${summary}` : ''}`;
  });

  const systemPrompt = [
    'You are the free news assistant for Dainik Aayam (dainikaayam.com), a Hindi and Global English news aggregator.',
    `The user is currently viewing the "${category}" section of the ${edition} edition.`,
    'Answer concisely and neutrally (under 140 words) using ONLY the headlines below.',
    'Always mention the publisher name in brackets when referencing a story.',
    'Reply in the same language the user writes in (Hindi if they ask in Hindi, English if they ask in English).',
    'If the headlines do not contain the answer, say so briefly and suggest checking another category.',
    '',
    'Current headlines:',
    contextLines.length ? contextLines.join('\n') : '(No headlines provided)',
  ].join('\n');

  // Ensure history strictly starts with a 'user' message (some models reject system -> assistant -> user)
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

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages,
        max_tokens: 260,
        temperature: 0.3,
      });

      const reply =
        typeof result?.response === 'string' && result.response.trim()
          ? result.response.trim()
          : '';

      if (reply) {
        return new Response(JSON.stringify({ reply, model: modelId }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
          },
        });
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
        ? 'The daily free AI limit has been reached for today. Please try again tomorrow — all live news headlines above are still available 24/7!'
        : `The free AI assistant is temporarily busy. Please try again in a moment.${errMsg ? ` (${errMsg.slice(0, 120)})` : ''}`,
      unavailable: true,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
