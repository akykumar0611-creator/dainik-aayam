import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLES } from '../src/data/articles.js';
import { SITE_CONFIG, TOPIC_LABELS } from '../src/data/siteConfig.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, '../public/rss.xml');
const SITE_URL = `https://${SITE_CONFIG.domain}`;
const FEED_URL = `${SITE_URL}/rss.xml`;
const MAX_ITEMS = 50;

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822(dateStr) {
  const clean = String(dateStr || '').trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(clean)
    ? new Date(`${clean}T06:00:00Z`)
    : new Date(clean || Date.now());
  return Number.isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
}

const sorted = [...ARTICLES]
  .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
  .slice(0, MAX_ITEMS);

const latestBuildDate = sorted.length > 0 ? toRfc822(sorted[0].date) : new Date().toUTCString();

const itemsXml = sorted.map((article) => {
  const link = `${SITE_URL}/?article=${encodeURIComponent(article.id)}`;
  const category = TOPIC_LABELS[article.topic] || article.tag || 'Global Affairs';
  const imageUrl = article.image
    ? article.image.startsWith('http')
      ? article.image
      : `${SITE_URL}${article.image}`
    : '';
  const enclosure = imageUrl
    ? `\n      <enclosure url="${escapeXml(imageUrl)}" length="0" type="image/webp" />`
    : '';

  return [
    '    <item>',
    `      <title>${escapeXml(article.title)}</title>`,
    `      <link>${escapeXml(link)}</link>`,
    `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
    `      <description>${escapeXml(article.summary || '')}</description>`,
    `      <category>${escapeXml(category)}</category>`,
    `      <author>${escapeXml(`${SITE_CONFIG.contactEmail} (${article.author || `${SITE_CONFIG.name} Editorial`})`)}</author>`,
    `      <pubDate>${toRfc822(article.date)}</pubDate>${enclosure}`,
    '    </item>',
  ].join('\n');
});

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  '  <channel>',
  `    <title>${escapeXml(SITE_CONFIG.name)}</title>`,
  `    <link>${SITE_URL}/</link>`,
  `    <description>${escapeXml(SITE_CONFIG.tagline)}</description>`,
  '    <language>en</language>',
  `    <lastBuildDate>${latestBuildDate}</lastBuildDate>`,
  `    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />`,
  '    <image>',
  `      <url>${SITE_URL}/favicon-512x512.png</url>`,
  `      <title>${escapeXml(SITE_CONFIG.name)}</title>`,
  `      <link>${SITE_URL}/</link>`,
  '    </image>',
  ...itemsXml,
  '  </channel>',
  '</rss>',
  '',
].join('\n');

writeFileSync(OUT_PATH, xml, 'utf8');
console.log(`Generated rss.xml with ${sorted.length} items.`);
