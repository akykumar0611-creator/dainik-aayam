const REPO_OWNER = 'akykumar0611-creator';
const REPO_NAME = 'dainik-aayam';
const BRANCH = 'main';
const ARTICLES_PATH = 'src/data/articles.js';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const CORS_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), { status, headers: CORS_HEADERS });
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function utf8ToBase64(str) {
  return bytesToBase64(new TextEncoder().encode(str));
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function timingSafeEqual(a = '', b = '') {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function signValue(secret, value) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(value));
  return bytesToBase64(new Uint8Array(sig))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function getSigningSecret(env) {
  return env.ADMIN_SESSION_SECRET || `${env.ADMIN_ID}:${env.ADMIN_PASSWORD}:dainik-aayam-admin`;
}

async function createToken(env, username) {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = `${username}.${exp}`;
  const sig = await signValue(getSigningSecret(env), payload);
  return `${payload}.${sig}`;
}

async function verifyToken(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [username, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!username || Number.isNaN(exp) || Date.now() > exp) return false;
  if (!timingSafeEqual(username, String(env.ADMIN_ID || ''))) return false;
  const expectedSig = await signValue(getSigningSecret(env), `${username}.${expStr}`);
  return timingSafeEqual(providedSig, expectedSig);
}

function isConfigured(env) {
  return Boolean(env?.ADMIN_ID && env?.ADMIN_PASSWORD);
}

function slugify(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60) || `article-${Date.now()}`;
}

function serializeArticlesFile(articles) {
  return [
    '// Dainik Aayam — Original In-Depth Articles (₹0/month, stored right in GitHub).',
    '// Managed via /admin or directly on GitHub. Cloudflare auto-updates dainikaayam.com!',
    '',
    `export const ARTICLES = ${JSON.stringify(articles, null, 2)};`,
    '',
  ].join('\n');
}

function parseArticlesFile(sourceText) {
  const match = sourceText.match(/export const ARTICLES\s*=\s*(\[[\s\S]*\]);/);
  if (!match) throw new Error('Could not parse ARTICLES array in src/data/articles.js');
  // Parse JSON if stored as JSON (written by Admin Studio); otherwise evaluate safely via Function
  try {
    return JSON.parse(match[1]);
  } catch {
    // eslint-disable-next-line no-new-func
    return new Function(`return (${match[1]});`)();
  }
}

async function githubFetch(env, apiPath, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/${apiPath}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'DainikAayam-Admin/1.0',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `GitHub API error (${res.status})`);
  }
  return data;
}

async function getArticlesFromGitHub(env) {
  const file = await githubFetch(env, `contents/${ARTICLES_PATH}?ref=${BRANCH}`);
  const text = base64ToUtf8(file.content || '');
  return {
    sha: file.sha,
    articles: parseArticlesFile(text),
  };
}

export async function handleAdminRequest(request, env, pathname) {
  // 1. Login
  if (pathname === '/api/admin/login' && request.method === 'POST') {
    if (!isConfigured(env)) {
      return jsonResponse(
        {
          error:
            'Admin credentials are not set yet. In Cloudflare Worker → Settings → Variables & Secrets, add ADMIN_ID, ADMIN_PASSWORD, and GITHUB_TOKEN.',
        },
        503
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request.' }, 400);
    }

    const id = String(body?.id || '').trim();
    const password = String(body?.password || '');

    if (
      !timingSafeEqual(id, String(env.ADMIN_ID)) ||
      !timingSafeEqual(password, String(env.ADMIN_PASSWORD))
    ) {
      return jsonResponse({ error: 'Invalid Admin ID or Password.' }, 401);
    }

    const token = await createToken(env, id);
    return jsonResponse({
      token,
      adminId: id,
      githubReady: Boolean(env.GITHUB_TOKEN),
    });
  }

  // All remaining routes require a valid signed admin token
  if (!isConfigured(env)) {
    return jsonResponse({ error: 'Admin secrets not configured on Cloudflare.' }, 503);
  }
  const authorized = await verifyToken(request, env);
  if (!authorized) {
    return jsonResponse({ error: 'Unauthorized. Please log in again.' }, 401);
  }

  if (!env.GITHUB_TOKEN) {
    return jsonResponse(
      {
        error:
          'GITHUB_TOKEN secret is missing. Add a fine-grained GitHub token (Contents: Read & Write) in Cloudflare Worker → Settings → Variables & Secrets.',
      },
      503
    );
  }

  // 2. List live articles directly from GitHub
  if (pathname === '/api/admin/articles' && request.method === 'GET') {
    try {
      const { articles } = await getArticlesFromGitHub(env);
      return jsonResponse({ articles });
    } catch (err) {
      return jsonResponse({ error: err.message || 'Could not load articles.' }, 500);
    }
  }

  // 3. Publish a new article (with optional base64 image upload)
  if (pathname === '/api/admin/articles' && request.method === 'POST') {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON request.' }, 400);
    }

    const title = String(body?.title || '').trim();
    const summary = String(body?.summary || '').trim();
    const language = body?.language === 'hi' ? 'hi' : 'en';
    const tag = String(body?.tag || 'India').trim().slice(0, 30);
    const topic = String(body?.topic || slugify(tag)).trim();
    const readTime = String(body?.readTime || '4 min read').trim().slice(0, 24);
    const date = String(body?.date || new Date().toISOString().slice(0, 10)).trim();
    const author = String(body?.author || 'Dainik Aayam Editorial').trim().slice(0, 60);
    const bodyParagraphs = Array.isArray(body?.body)
      ? body.body.map((p) => String(p || '').trim()).filter(Boolean)
      : String(body?.body || '')
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);
    const highlights = Array.isArray(body?.highlights)
      ? body.highlights.map((h) => String(h || '').trim()).filter(Boolean)
      : String(body?.highlights || '')
          .split('\n')
          .map((h) => h.replace(/^[•*-]\s*/, '').trim())
          .filter(Boolean);
    const sources = Array.isArray(body?.sources)
      ? body.sources.filter((s) => s?.label && s?.url)
      : [];

    if (!title || !summary || bodyParagraphs.length === 0) {
      return jsonResponse(
        { error: 'Title, summary, and at least one paragraph are required.' },
        400
      );
    }

    const id = String(body?.id || '').trim() ? slugify(body.id) : slugify(title);
    let imagePath = '';

    // Upload image file to public/images/ if provided as base64
    if (body?.imageBase64 && typeof body.imageBase64 === 'string') {
      const extMatch = String(body.imageName || 'photo.jpg').toLowerCase().match(/\.(png|jpe?g|webp|gif)$/);
      const ext = extMatch ? extMatch[1].replace('jpeg', 'jpg') : 'jpg';
      const fileName = `${id}-${Date.now().toString(36)}.${ext}`;
      const repoImagePath = `public/images/${fileName}`;
      const cleanBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

      try {
        await githubFetch(env, `contents/${repoImagePath}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `Add article image: ${fileName}`,
            content: cleanBase64,
            branch: BRANCH,
          }),
        });
        imagePath = `/images/${fileName}`;
      } catch (err) {
        return jsonResponse({ error: `Image upload failed: ${err.message}` }, 500);
      }
    }

    const newArticle = {
      id,
      topic,
      language,
      tag,
      title,
      summary,
      author,
      date,
      readTime,
      ...(imagePath ? { image: imagePath } : {}),
      ...(imagePath && body?.imageCredit ? { imageCredit: String(body.imageCredit).trim() } : {}),
      body: bodyParagraphs,
      highlights,
      sources,
    };

    try {
      const { sha, articles } = await getArticlesFromGitHub(env);
      const uniqueId = articles.some((a) => a.id === newArticle.id)
        ? `${newArticle.id}-${Date.now().toString(36).slice(-4)}`
        : newArticle.id;
      newArticle.id = uniqueId;

      const updated = [newArticle, ...articles];
      await githubFetch(env, `contents/${ARTICLES_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Publish article via Admin Studio: ${title}`,
          content: utf8ToBase64(serializeArticlesFile(updated)),
          sha,
          branch: BRANCH,
        }),
      });

      return jsonResponse({
        ok: true,
        article: newArticle,
        articles: updated,
        message: 'Published! Cloudflare will update dainikaayam.com in ~1 minute.',
      });
    } catch (err) {
      return jsonResponse({ error: `Publish failed: ${err.message}` }, 500);
    }
  }

  // 4. Delete an article by id
  if (pathname.startsWith('/api/admin/articles/') && request.method === 'DELETE') {
    const id = decodeURIComponent(pathname.replace('/api/admin/articles/', '').trim());
    if (!id) return jsonResponse({ error: 'Missing article id.' }, 400);

    try {
      const { sha, articles } = await getArticlesFromGitHub(env);
      const target = articles.find((a) => a.id === id);
      if (!target) {
        return jsonResponse({ error: 'Article not found.' }, 404);
      }

      const updated = articles.filter((a) => a.id !== id);
      await githubFetch(env, `contents/${ARTICLES_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Delete article via Admin Studio: ${target.title}`,
          content: utf8ToBase64(serializeArticlesFile(updated)),
          sha,
          branch: BRANCH,
        }),
      });

      return jsonResponse({
        ok: true,
        articles: updated,
        message: 'Deleted! Cloudflare will update dainikaayam.com in ~1 minute.',
      });
    } catch (err) {
      return jsonResponse({ error: `Delete failed: ${err.message}` }, 500);
    }
  }

  return jsonResponse({ error: 'Not found' }, 404);
}
