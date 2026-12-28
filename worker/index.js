import { handleChatRequest } from '../functions/api/chat.js';
import { ARTICLES } from '../src/data/articles.js';

const SITE_URL = 'https://strategicfolio.com';
const SITE_NAME = 'The Strategic Folio';

const ALLOWED_ORIGINS = new Set([
  'https://strategicfolio.com',
  'https://www.strategicfolio.com',
]);

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : SITE_URL;
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
}

function withSecurityHeaders(response, extraHeaders = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  for (const [key, value] of Object.entries(extraHeaders)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildArticleSeoHtml(html, article) {
  const pageUrl = `${SITE_URL}/?article=${encodeURIComponent(article.id)}`;
  const title = `${article.title} — ${SITE_NAME}`;
  const description = article.summary || `${article.title} — Read on ${SITE_NAME}.`;
  const imageUrl = article.image
    ? article.image.startsWith('http')
      ? article.image
      : `${SITE_URL}${article.image}`
    : `${SITE_URL}/favicon-512x512.png`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description,
    image: [imageUrl],
    datePublished: article.date,
    dateModified: article.date,
    author: {
      '@type': 'Organization',
      name: article.author || `${SITE_NAME} Editorial`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon-512x512.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    inLanguage: 'en',
  };

  const headInject = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml(article.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(article.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');

  const bodyLines = (article.body || [])
    .map((line) => {
      const trimmed = String(line || '').trim();
      if (trimmed.startsWith('## ')) return `<h2>${escapeHtml(trimmed.slice(3))}</h2>`;
      return `<p>${escapeHtml(trimmed)}</p>`;
    })
    .join('\n');

  const noscriptArticle = `<noscript><article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(description)}</p>${bodyLines}</article></noscript>`;

  // Strip existing default tags we are replacing so there are no duplicate meta tags
  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '')
    .replace(/<link\s+rel="canonical"[^>]*>/i, '')
    .replace(/<meta\s+name="robots"[^>]*>/i, '')
    .replace(/<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta\s+name="twitter:[^"]*"[^>]*>/gi, '');

  updated = updated.replace('</head>', `    ${headInject}\n  </head>`);
  updated = updated.replace('</body>', `    ${noscriptArticle}\n  </body>`);
  return updated;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = getCorsHeaders(request);

    if (url.pathname === '/api/chat') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: { ...SECURITY_HEADERS, ...corsHeaders } });
      }
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...SECURITY_HEADERS, ...corsHeaders },
        });
      }
      const origin = request.headers.get('Origin');
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return new Response(JSON.stringify({ error: 'Forbidden origin' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...SECURITY_HEADERS },
        });
      }
      const res = await handleChatRequest(request, env);
      return withSecurityHeaders(res, corsHeaders);
    }

    if (url.pathname === '/api/translate') {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...SECURITY_HEADERS },
      });
    }

    // Dynamic per-article SEO tags & JSON-LD schema for /?article=<id>
    if (request.method === 'GET' && url.pathname === '/') {
      const articleId = url.searchParams.get('article');
      if (articleId) {
        const article = ARTICLES.find((a) => a.id === articleId);
        if (article) {
          const assetRes = await env.ASSETS.fetch(
            new Request(new URL('/', url.origin), { method: 'GET' })
          );
          if (assetRes.ok) {
            const rawHtml = await assetRes.text();
            const seoHtml = buildArticleSeoHtml(rawHtml, article);
            return new Response(seoHtml, {
              status: 200,
              headers: {
                'Content-Type': 'text/html; charset=utf-8',
                'Cache-Control': 'public, max-age=300, s-maxage=3600',
                ...SECURITY_HEADERS,
              },
            });
          }
        }
      }
    }

    const assetRes = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetRes);
  },
};
