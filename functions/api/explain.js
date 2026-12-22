const FALLBACK_MODELS = [
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
};

export async function handleExplainRequest(request, env) {
  if (!env || !env.AI) {
    return new Response(
      JSON.stringify({
        text: 'Free AI summary is unavailable right now. Please read the original story using the link below.',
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

  const title = String(body?.title || '').trim().slice(0, 220);
  const summary = String(body?.summary || '').trim().slice(0, 320);
  const source = String(body?.source || '').trim().slice(0, 60);
  const targetLang = body?.targetLang === 'en' ? 'en' : 'hi';

  if (!title) {
    return new Response(JSON.stringify({ error: 'Missing article title.' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const instruction =
    targetLang === 'hi'
      ? 'Rewrite and/or translate the news headline and short snippet below into 2 very simple, neutral, factual Hindi (Devanagari) sentences. Do NOT add facts not present in the text. Output only the 2 Hindi sentences with no extra intro.'
      : 'Rewrite the news headline and short snippet below into 2 very simple, neutral, factual English sentences. Do NOT add facts not present in the text. Output only the 2 English sentences with no extra intro.';

  const userContent = [
    source ? `Source: ${source}` : '',
    `Headline: ${title}`,
    summary ? `Snippet: ${summary}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const messages = [
    { role: 'system', content: instruction },
    { role: 'user', content: userContent },
  ];

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages,
        max_tokens: 180,
        temperature: 0.25,
      });
      const text =
        typeof result?.response === 'string' && result.response.trim()
          ? result.response.trim()
          : '';
      if (text) {
        return new Response(JSON.stringify({ text, targetLang, model: modelId }), {
          status: 200,
          headers: CORS_HEADERS,
        });
      }
    } catch (err) {
      lastError = err;
      console.error(`Workers AI explain error (${modelId}):`, err?.message || err);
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
      text: isQuota
        ? 'Daily free AI limit reached — try again tomorrow or open the original story.'
        : 'Could not generate a quick summary right now. Please try again in a moment.',
      unavailable: true,
    }),
    { status: 200, headers: CORS_HEADERS }
  );
}
