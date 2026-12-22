import { handleChatRequest } from '../functions/api/chat.js';
import { handleTranslateRequest } from '../functions/api/translate.js';
import { ARTICLES } from '../src/data/articles.js';

const SITE_URL = 'https://dainikaayam.com';
const SITE_NAME = 'Dainik Aayam';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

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
  const description = article.summary || `${article.title} — Read in English or Hindi on ${SITE_NAME}.`;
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
    inLanguage: ['en', 'hi'],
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

    if (url.pathname === '/api/chat') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      }
      return handleChatRequest(request, env);
    }

    if (url.pathname === '/api/translate') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
        });
      }
      return handleTranslateRequest(request, env);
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
              },
            });
          }
        }
      }
    }

    return env.ASSETS.fetch(request);
  },
};
