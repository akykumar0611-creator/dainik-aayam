import { RSS_FEEDS_BY_EDITION } from '../../src/data/feeds.js';
import { clusterArticles, extractTrendingTopics } from '../../src/utils/newsUtils.js';

const CACHE_SECONDS = 900; // 15 minutes
const MAX_SUMMARY_LENGTH = 180;
const MAX_ITEMS_PER_FEED = 16;

function decodeEntities(text = '') {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripHtml(html = '') {
  return decodeEntities(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text = '', maxLen = MAX_SUMMARY_LENGTH) {
  if (!text || text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

function extractTag(block, tag) {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? match[1].trim() : '';
}

function extractAtomLink(block) {
  const hrefMatch = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i)
    || block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return decodeEntities(hrefMatch[1]).trim();
  return decodeEntities(extractTag(block, 'link')).trim();
}

function toIsoDate(rawDate) {
  if (!rawDate) return new Date().toISOString();
  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

function parseFeedXml(xml, sourceName, category) {
  const items = [];

  // 1. RSS 2.0 & RDF (<item>...</item>)
  const itemRegex = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null && items.length < MAX_ITEMS_PER_FEED) {
    const block = match[1];
    const title = stripHtml(extractTag(block, 'title'));
    const link = decodeEntities(extractTag(block, 'link')).trim();
    const rawDesc = extractTag(block, 'description') || extractTag(block, 'summary');
    const summary = truncate(stripHtml(rawDesc), MAX_SUMMARY_LENGTH);
    const pubDateRaw =
      stripHtml(extractTag(block, 'pubDate')) ||
      stripHtml(extractTag(block, 'dc:date')) ||
      stripHtml(extractTag(block, 'published'));

    if (!title || !link || !link.startsWith('http')) continue;

    items.push({
      id: `${category}-${sourceName}-${link}`,
      title,
      summary,
      source: sourceName,
      category,
      link,
      pubDate: toIsoDate(pubDateRaw),
    });
  }

  // 2. Atom fallback (<entry>...</entry>) for feeds like The Verge
  if (items.length === 0) {
    const entryRegex = /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi;
    while ((match = entryRegex.exec(xml)) !== null && items.length < MAX_ITEMS_PER_FEED) {
      const block = match[1];
      const title = stripHtml(extractTag(block, 'title'));
      const link = extractAtomLink(block);
      const rawDesc = extractTag(block, 'summary') || extractTag(block, 'content');
      const summary = truncate(stripHtml(rawDesc), MAX_SUMMARY_LENGTH);
      const pubDateRaw =
        stripHtml(extractTag(block, 'published')) ||
        stripHtml(extractTag(block, 'updated'));

      if (!title || !link || !link.startsWith('http')) continue;

      items.push({
        id: `${category}-${sourceName}-${link}`,
        title,
        summary,
        source: sourceName,
        category,
        link,
        pubDate: toIsoDate(pubDateRaw),
      });
    }
  }

  return items;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const requestedEdition = (url.searchParams.get('edition') || 'hi').toLowerCase();
  const edition = RSS_FEEDS_BY_EDITION[requestedEdition] ? requestedEdition : 'hi';
  const editionFeeds = RSS_FEEDS_BY_EDITION[edition];

  const requestedCategory = (url.searchParams.get('category') || 'top').toLowerCase();
  const category = editionFeeds[requestedCategory] ? requestedCategory : 'top';
  const feeds = editionFeeds[category];

  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: {
          'User-Agent': 'DainikAayam-RSS-Aggregator/1.0 (+https://dainikaayam.com)',
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
        },
        cf: {
          cacheTtl: CACHE_SECONDS,
          cacheEverything: true,
        },
      });

      if (!response.ok) {
        throw new Error(`Feed failed: ${feed.name} (${response.status})`);
      }

      const xml = await response.text();
      return parseFeedXml(xml, feed.name, category);
    })
  );

  const seenLinks = new Set();
  const articles = [];

  for (const result of results) {
    if (result.status !== 'fulfilled') continue;
    for (const item of result.value) {
      if (seenLinks.has(item.link)) continue;
      seenLinks.add(item.link);
      articles.push(item);
    }
  }

  articles.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  const trending = extractTrendingTopics(articles, 8);
  const clustered = clusterArticles(articles);
  const sources = [...new Set(feeds.map((f) => f.name))];

  const payload = {
    edition,
    category,
    updatedAt: new Date().toISOString(),
    count: clustered.length,
    rawCount: articles.length,
    sources,
    trending,
    articles: clustered,
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=300, s-maxage=${CACHE_SECONDS}`,
      'Access-Control-Allow-Origin': '*',
    },
  });
}
