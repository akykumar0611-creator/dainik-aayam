// Pure JS helpers shared by the Cloudflare Worker (/api/news) and the React frontend.
// No browser-only or Node-only APIs used here.

const HINDI_STOPWORDS = new Set([
  'के', 'की', 'का', 'को', 'में', 'से', 'पर', 'है', 'हैं', 'था', 'थे', 'थी',
  'और', 'या', 'ने', 'भी', 'यह', 'वह', 'इस', 'उस', 'कि', 'जो', 'कर', 'किया',
  'किए', 'करने', 'हो', 'हुआ', 'हुई', 'हुए', 'होता', 'होती', 'होते', 'गया',
  'गई', 'गए', 'दिया', 'दी', 'दिए', 'लिया', 'ली', 'लिए', 'साथ', 'बाद', 'पहले',
  'अब', 'तक', 'तो', 'ही', 'नहीं', 'एक', 'दो', 'तीन', 'सब', 'कुछ', 'कोई',
  'क्या', 'क्यों', 'कब', 'कहां', 'कैसे', 'अपने', 'अपनी', 'अपना', 'रहा', 'रही',
  'रहे', 'सकते', 'सकता', 'सकती', 'वाले', 'वाला', 'वाली', 'जब', 'तब', 'बहुत',
  'अधिक', 'कम', 'फिर', 'लेकिन', 'मगर', 'परंतु', 'यदि', 'अगर', 'द्वारा', 'लिए',
  'बारे', 'साल', 'दिन', 'आज', 'कल', 'बड़ी', 'बड़े', 'बड़ा', 'नए', 'नई', 'नया',
  'कहा', 'बताया', 'बोले', 'मिली', 'मिले', 'मिला', 'जा', 'जाएगा', 'जाएगी',
  'जाएंगे', 'हुईं', 'होगी', 'होगा', 'होंगे', 'करते', 'करता', 'करती', 'रखे',
  'समेत', 'बीच', 'ओर', 'तहत', 'प्रति', 'रुपये', 'करोड़', 'लाख', 'जानें',
  'देखें', 'पढ़ें', 'खबर', 'वीडियो', 'लाइव', 'अपडेट', 'news', 'hindi', 'live',
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'are', 'was', 'were',
  'has', 'have', 'will', 'not', 'but', 'into', 'over', 'after', 'about',
  'india', 'says', 'said', 'new', 'top', 'video', 'watch', 'read', 'update',
]);

export function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !HINDI_STOPWORDS.has(token) && !/^\d+$/.test(token));
}

export function extractTrendingTopics(articles = [], maxTopics = 8) {
  const docFreq = new Map();

  for (const article of articles) {
    const uniqueTokens = new Set(tokenize(article.title || ''));
    for (const token of uniqueTokens) {
      docFreq.set(token, (docFreq.get(token) || 0) + 1);
    }
  }

  return Array.from(docFreq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, maxTopics)
    .map(([term, count]) => ({ term, count }));
}

function similarity(tokensA, tokensB) {
  if (!tokensA.size || !tokensB.size) return 0;
  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection += 1;
  }
  const minSize = Math.min(tokensA.size, tokensB.size);
  const overlapCoeff = intersection / minSize;
  const jaccard = intersection / (tokensA.size + tokensB.size - intersection);
  return { intersection, overlapCoeff, jaccard };
}

export function clusterArticles(articles = []) {
  const clusters = [];

  for (const article of articles) {
    const tokens = new Set(tokenize(article.title || ''));
    let matchedCluster = null;

    for (const cluster of clusters) {
      // Only group different publishers covering the same story (or very close duplicates)
      const { intersection, overlapCoeff, jaccard } = similarity(tokens, cluster.tokens);
      const isRelated =
        (intersection >= 3 && overlapCoeff >= 0.45) ||
        (intersection >= 2 && jaccard >= 0.45);

      if (isRelated) {
        matchedCluster = cluster;
        break;
      }
    }

    if (matchedCluster) {
      const alreadyHasSource = matchedCluster.related.some(
        (item) => item.link === article.link
      );
      if (!alreadyHasSource) {
        matchedCluster.related.push({
          title: article.title,
          source: article.source,
          link: article.link,
          pubDate: article.pubDate,
        });
        for (const t of tokens) {
          matchedCluster.tokens.add(t);
        }
      }
    } else {
      clusters.push({
        tokens: new Set(tokens),
        primary: article,
        related: [],
      });
    }
  }

  return clusters.map(({ primary, related }) => {
    const uniqueSources = new Set([primary.source, ...related.map((r) => r.source)]);
    return {
      ...primary,
      related,
      sourceCount: uniqueSources.size,
    };
  });
}
