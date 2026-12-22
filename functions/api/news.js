import { RSS_FEEDS } from '../../src/data/feeds.js';
import { clusterArticles, extractTrendingTopics } from '../../src/utils/newsUtils.js';

const CACHE_SECONDS = 900; // 15 minutes
const MAX_SUMMARY_LENGTH = 180;
const MAX_ITEMS_PER_FEED = 18;

function decodeEntities(text = '') {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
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

function parseRss(xml, sourceName, category) {
  const items = [];
  const itemRegex = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null && items.length < MAX_ITEMS_PER_FEED) {
    const block = match[1];
    const title = stripHtml(extractTag(block, 'title'));
    const link = decodeEntities(extractTag(block, 'link')).trim();
    const rawDesc = extractTag(block, 'description');
    const summary = truncate(stripHtml(rawDesc), MAX_SUMMARY_LENGTH);
    const pubDateRaw = stripHtml(extractTag(block, 'pubDate'));
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
    const pubDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    if (!title || !link) continue;

    items.push({
      id: `${category}-${sourceName}-${link}`,
      title,
      summary,
      source: sourceName,
      category,
      link,
      pubDate,
    });
  }

  return items;
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const requestedCategory = (url.searchParams.get('category') || 'top').toLowerCase();
  const category = RSS_FEEDS[requestedCategory] ? requestedCategory : 'top';
  const feeds = RSS_FEEDS[category];

  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: {
          'User-Agent': 'DainikAayam-RSS-Aggregator/1.0 (+https://dainikaayam.com)',
          Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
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
      return parseRss(xml, feed.name, category);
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
