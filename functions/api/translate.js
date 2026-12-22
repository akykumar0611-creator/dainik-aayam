const FALLBACK_MODELS = [
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
};

function safeParseJson(raw = '') {
  const trimmed = raw.trim();
  const match = trimmed.match(/\{[\s\S]*\}/);
  const candidate = match ? match[0] : trimmed;
  return JSON.parse(candidate);
}

export async function handleTranslateRequest(request, env) {
  if (!env || !env.AI) {
    return new Response(
      JSON.stringify({
        error: 'Translation service is unavailable right now. Please read in the original language.',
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

  const targetLang = body?.targetLang === 'en' ? 'en' : 'hi';
  const targetName = targetLang === 'hi' ? 'natural, clear Hindi (Devanagari script)' : 'natural, clear English';

  const title = String(body?.title || '').trim().slice(0, 260);
  const summary = String(body?.summary || '').trim().slice(0, 420);
  const paragraphs = Array.isArray(body?.body)
    ? body.body.slice(0, 8).map((p) => String(p || '').trim().slice(0, 900))
    : [];
  const highlights = Array.isArray(body?.highlights)
    ? body.highlights.slice(0, 5).map((h) => String(h || '').trim().slice(0, 240))
    : [];

  if (!title) {
    return new Response(JSON.stringify({ error: 'Missing article content.' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  const payloadToTranslate = {
    title,
    summary,
    body: paragraphs,
    highlights,
  };

  const systemPrompt = [
    `Translate the JSON article below into ${targetName}.`,
    'Preserve meaning, tone, numbers, and proper nouns accurately. Do NOT add or invent facts.',
    'Return ONLY valid JSON with the exact keys: "title", "summary", "body" (array of strings), "highlights" (array of strings).',
  ].join('\n');

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: JSON.stringify(payloadToTranslate) },
  ];

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages,
        max_tokens: 1400,
        temperature: 0.2,
      });

      const raw = typeof result?.response === 'string' ? result.response : '';
      if (!raw.trim()) continue;

      const parsed = safeParseJson(raw);
      if (parsed && typeof parsed.title === 'string' && Array.isArray(parsed.body)) {
        return new Response(
          JSON.stringify({
            targetLang,
            title: parsed.title,
            summary: typeof parsed.summary === 'string' ? parsed.summary : summary,
            body: parsed.body.map((p) => String(p)),
            highlights: Array.isArray(parsed.highlights)
              ? parsed.highlights.map((h) => String(h))
              : [],
            model: modelId,
          }),
          { status: 200, headers: CORS_HEADERS }
        );
      }
    } catch (err) {
      lastError = err;
      console.error(`Workers AI translate error (${modelId}):`, err?.message || err);
    }
  }

  const errMsg = String(lastError?.message || '').toLowerCase();
  const isQuota =
    errMsg.includes('limit') ||
    errMsg.includes('quota') ||
    errMsg.includes('neuron') ||
    errMsg.includes('429');

  return new Response(
    JSON.stringify({
      error: isQuota
        ? 'Daily free AI translation limit reached. Please try again tomorrow or read in the original language.'
        : 'Could not translate this article right now. Please try again in a moment.',
      unavailable: true,
    }),
    { status: 200, headers: CORS_HEADERS }
  );
}
