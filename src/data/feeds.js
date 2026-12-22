export const SITE_CONFIG = {
  name: 'Dainik Aayam',
  tagline: 'Hindi & Global News, Curated Clearly',
  domain: 'dainikaayam.com',
  contactEmail: 'contact@dainikaayam.com',
};

export const EDITIONS = [
  { id: 'hi', label: 'HI', name: 'Hindi' },
  { id: 'en', label: 'EN', name: 'Global English' },
];

export const CATEGORIES = [
  { id: 'top', label: 'Top News' },
  { id: 'india', label: 'India' },
  { id: 'world', label: 'World' },
  { id: 'business', label: 'Business' },
  { id: 'sports', label: 'Sports' },
  { id: 'tech', label: 'Tech' },
  { id: 'entertainment', label: 'Entertainment' },
];

// All publisher names verified live (HTTP 200 OK)
export const SOURCES_BY_EDITION = {
  hi: ['BBC Hindi', 'ABP Live', 'Amar Ujala', 'Aaj Tak', 'NDTV India'],
  en: [
    'BBC News',
    'The Guardian',
    'Al Jazeera',
    'France 24',
    'DW',
    'The Hindu',
    'NDTV',
    'CNBC',
    'Ars Technica',
    'The Verge',
  ],
};

// Verified public RSS feeds grouped by edition (hi = Hindi, en = Global English).
export const RSS_FEEDS_BY_EDITION = {
  hi: {
    top: [
      { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/rss.xml' },
      { name: 'ABP Live', url: 'https://www.abplive.com/home/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/breaking-news.xml' },
      { name: 'Aaj Tak', url: 'https://www.aajtak.in/rssfeeds/?id=home' },
      { name: 'NDTV India', url: 'https://feeds.feedburner.com/ndtvkhabar-latest' },
    ],
    india: [
      { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/india/rss.xml' },
      { name: 'ABP Live', url: 'https://www.abplive.com/news/india/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/india-news.xml' },
      { name: 'NDTV India', url: 'https://feeds.feedburner.com/ndtvkhabar-latest' },
    ],
    world: [
      { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/international/rss.xml' },
      { name: 'ABP Live', url: 'https://www.abplive.com/news/world/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/world.xml' },
    ],
    business: [
      { name: 'ABP Live', url: 'https://www.abplive.com/business/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/business.xml' },
    ],
    sports: [
      { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/sport/rss.xml' },
      { name: 'ABP Live', url: 'https://www.abplive.com/sports/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/sports.xml' },
    ],
    tech: [
      { name: 'ABP Live', url: 'https://www.abplive.com/technology/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/technology.xml' },
    ],
    entertainment: [
      { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/entertainment/rss.xml' },
      { name: 'ABP Live', url: 'https://www.abplive.com/entertainment/feed' },
      { name: 'Amar Ujala', url: 'https://www.amarujala.com/rss/entertainment.xml' },
    ],
  },
  en: {
    top: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
      { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
      { name: 'France 24', url: 'https://www.france24.com/en/rss' },
      { name: 'NDTV', url: 'https://feeds.feedburner.com/ndtvnews-top-stories' },
    ],
    india: [
      { name: 'The Hindu', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
      { name: 'NDTV', url: 'https://feeds.feedburner.com/ndtvnews-india-news' },
    ],
    world: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/world/rss' },
      { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
      { name: 'France 24', url: 'https://www.france24.com/en/rss' },
      { name: 'DW', url: 'https://rss.dw.com/rdf/rss-en-all' },
      { name: 'The Hindu', url: 'https://www.thehindu.com/news/international/feeder/default.rss' },
      { name: 'NDTV', url: 'https://feeds.feedburner.com/ndtvnews-world-news' },
    ],
    business: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/business/rss' },
      { name: 'CNBC', url: 'https://www.cnbc.com/id/10001147/device/rss/rss.html' },
      { name: 'The Hindu', url: 'https://www.thehindu.com/business/feeder/default.rss' },
    ],
    sports: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/sport/rss' },
      { name: 'The Hindu', url: 'https://www.thehindu.com/sport/feeder/default.rss' },
    ],
    tech: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/technology/rss' },
      { name: 'CNBC', url: 'https://www.cnbc.com/id/19854910/device/rss/rss.html' },
      { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' },
      { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml' },
      { name: 'The Hindu', url: 'https://www.thehindu.com/sci-tech/technology/feeder/default.rss' },
    ],
    entertainment: [
      { name: 'BBC News', url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml' },
      { name: 'The Guardian', url: 'https://www.theguardian.com/culture/rss' },
      { name: 'The Hindu', url: 'https://www.thehindu.com/entertainment/feeder/default.rss' },
    ],
  },
};

export const ALL_SOURCES = SOURCES_BY_EDITION.hi;
export const RSS_FEEDS = RSS_FEEDS_BY_EDITION.hi;

// Fallback sample headlines shown only during local preview when /api/news isn't running.
export const DEMO_ARTICLES_BY_EDITION = {
  hi: [
    {
      id: 'demo-hi-1',
      title: 'देश में डिजिटल भुगतान ने रचा नया इतिहास, एक महीने में रिकॉर्ड लेनदेन दर्ज',
      summary: 'ऑनलाइन और यूपीआई भुगतान के बढ़ते उपयोग से छोटे व्यापारियों और ग्राहकों को सीधा लाभ मिल रहा है।',
      source: 'BBC Hindi',
      category: 'top',
      link: 'https://www.bbc.com/hindi',
      pubDate: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-hi-2',
      title: 'भारतीय अंतरिक्ष अनुसंधान संगठन के नए मिशन की तैयारियां अंतिम चरण में',
      summary: 'वैज्ञानिकों ने बताया कि आगामी प्रक्षेपण से संचार और मौसम की सटीक जानकारी मिलने में मदद होगी।',
      source: 'Amar Ujala',
      category: 'india',
      link: 'https://www.amarujala.com',
      pubDate: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-hi-3',
      title: 'वैश्विक बाजारों में स्थिरता के संकेत, निवेशकों की नजरें आगामी तिमाही नतीजों पर',
      summary: 'प्रमुख एशियाई और यूरोपीय बाजारों में आज मिला-जुला कारोबार देखने को मिला।',
      source: 'ABP Live',
      category: 'business',
      link: 'https://www.abplive.com',
      pubDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-hi-4',
      title: 'क्रिकेट सीरीज के लिए भारतीय टीम की घोषणा, युवा खिलाड़ियों को मिला मौका',
      summary: 'चयनकर्ताओं ने घरेलू क्रिकेट में शानदार प्रदर्शन करने वाले खिलाड़ियों पर भरोसा जताया है।',
      source: 'Aaj Tak',
      category: 'sports',
      link: 'https://www.aajtak.in',
      pubDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
  ],
  en: [
    {
      id: 'demo-en-1',
      title: 'Global leaders agree on new clean energy grid investment framework',
      summary: 'Major economies committed to expanding renewable power capacity and cross-border transmission links over the next decade.',
      source: 'BBC News',
      category: 'world',
      link: 'https://www.bbc.com/news',
      pubDate: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-en-2',
      title: 'Markets rally as inflation cools faster than expected across major economies',
      summary: 'Equities climbed in Asia and Europe following softer consumer price readings and upbeat earnings guidance.',
      source: 'CNBC',
      category: 'business',
      link: 'https://www.cnbc.com',
      pubDate: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-en-3',
      title: 'Open-source AI models narrow the performance gap with proprietary systems',
      summary: 'Researchers highlight strong gains in multilingual reasoning and lower deployment costs for developers worldwide.',
      source: 'Ars Technica',
      category: 'tech',
      link: 'https://arstechnica.com',
      pubDate: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    },
    {
      id: 'demo-en-4',
      title: 'India unveils expanded digital infrastructure push targeting rural connectivity',
      summary: 'The initiative aims to bring high-speed broadband and regional language services to millions more households.',
      source: 'The Hindu',
      category: 'india',
      link: 'https://www.thehindu.com',
      pubDate: new Date(Date.now() - 190 * 60 * 1000).toISOString(),
    },
  ],
};

export const DEMO_ARTICLES = DEMO_ARTICLES_BY_EDITION.hi;
