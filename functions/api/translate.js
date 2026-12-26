const FALLBACK_MODELS = [
  '@cf/meta/llama-3.1-8b-instruct-fast',
  '@cf/meta/llama-3.1-8b-instruct',
  '@cf/meta/llama-3.2-3b-instruct',
];

const CHUNK_SIZE = 6;
const SEP = '<<<DA_SEP>>>';

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': 'https://strategicfolio.com',
};

async function translateLines(env, lines, targetName) {
  const cleanLines = lines.map((l) => String(l || '').trim());
  const prompt = [
    `Translate each block separated by "${SEP}" into ${targetName}.`,
    `Keep the exact same number of "${SEP}" separators and keep leading "## " or "• " markers intact.`,
    'Do NOT add explanations, intro text, or markdown code fences.',
  ].join('\n');

  const input = cleanLines.join(`\n${SEP}\n`);

  let lastError = null;
  for (const modelId of FALLBACK_MODELS) {
    try {
      const result = await env.AI.run(modelId, {
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: input },
        ],
        max_tokens: 1800,
        temperature: 0.2,
      });

      const raw = typeof result?.response === 'string' ? result.response.trim() : '';
      if (!raw) continue;

      const parts = raw
        .split(SEP)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);

      if (parts.length >= cleanLines.length) {
        return { lines: parts.slice(0, cleanLines.length), model: modelId };
      }
    } catch (err) {
      lastError = err;
      console.error(`Workers AI translate error (${modelId}):`, err?.message || err);
    }
  }

  throw lastError || new Error('Translation did not return expected format.');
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
  const targetName =
    targetLang === 'hi'
      ? 'natural, clear Hindi (Devanagari script)'
      : 'natural, clear English';

  const title = String(body?.title || '').trim().slice(0, 260);
  const summary = String(body?.summary || '').trim().slice(0, 420);
  const paragraphs = Array.isArray(body?.body)
    ? body.body.map((p) => String(p || '').trim()).filter(Boolean)
    : [];
  const highlights = Array.isArray(body?.highlights)
    ? body.highlights.map((h) => String(h || '').trim()).filter(Boolean)
    : [];

  if (!title) {
    return new Response(JSON.stringify({ error: 'Missing article content.' }), {
      status: 400,
      headers: CORS_HEADERS,
    });
  }

  try {
    const headerLines = [title, summary];
    const headerRes = await translateLines(env, headerLines, targetName);

    const translatedBody = [];
    for (let i = 0; i < paragraphs.length; i += CHUNK_SIZE) {
      const slice = paragraphs.slice(i, i + CHUNK_SIZE);
      const res = await translateLines(env, slice, targetName);
      translatedBody.push(...res.lines);
    }

    let translatedHighlights = [];
    if (highlights.length > 0) {
      const hlRes = await translateLines(env, highlights, targetName);
      translatedHighlights = hlRes.lines;
    }

    return new Response(
      JSON.stringify({
        targetLang,
        title: headerRes.lines[0] || title,
        summary: headerRes.lines[1] || summary,
        body: translatedBody,
        highlights: translatedHighlights,
        model: headerRes.model,
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err) {
    const errMsg = String(err?.message || '').toLowerCase();
    const isQuota =
      errMsg.includes('limit') ||
      errMsg.includes('quota') ||
      errMsg.includes('neuron') ||
      errMsg.includes('429');

    return new Response(
      JSON.stringify({
        error: isQuota
          ? 'Daily free AI translation limit reached. Please try again tomorrow or read in English.'
          : 'Could not translate this article right now. Please try again in a moment.',
        unavailable: true,
      }),
      { status: 200, headers: CORS_HEADERS }
    );
  }
}
