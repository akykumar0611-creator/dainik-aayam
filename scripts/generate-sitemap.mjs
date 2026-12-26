import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLES } from '../src/data/articles.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../public/sitemap.xml');
const SITE_URL = 'https://strategicfolio.com';

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const today = new Date().toISOString().slice(0, 10);
const latestDate = ARTICLES.reduce((max, a) => {
  const d = String(a.date || '').trim();
  return d && d > max ? d : max;
}, today);

const urls = [
  {
    loc: `${SITE_URL}/`,
    lastmod: latestDate,
    changefreq: 'daily',
    priority: '1.0',
  },
  ...ARTICLES.map((article) => ({
    loc: `${SITE_URL}/?article=${encodeURIComponent(article.id)}`,
    lastmod: article.date || latestDate,
    changefreq: 'monthly',
    priority: article.featured ? '0.9' : '0.8',
  })),
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

writeFileSync(OUT_PATH, xml, 'utf8');
console.log(`Generated sitemap.xml with ${urls.length} URLs.`);
