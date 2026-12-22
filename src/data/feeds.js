export const SITE_CONFIG = {
  name: 'Dainik Aayam',
  tagline: 'Hindi News, Curated Clearly',
  domain: 'dainikaayam.com',
  contactEmail: 'contact@dainikaayam.com',
};

export const CATEGORIES = [
  { id: 'top', label: 'Top News' },
  { id: 'india', label: 'India' },
  { id: 'world', label: 'World' },
  { id: 'business', label: 'Business' },
  { id: 'sports', label: 'Sports' },
  { id: 'tech', label: 'Tech' },
  { id: 'entertainment', label: 'Entertainment' },
];

export const ALL_SOURCES = ['BBC Hindi', 'Navbharat Times', 'ABP Live'];

// Reliable public Hindi RSS feeds.
// Add or remove entries here to customize your sources.
export const RSS_FEEDS = {
  top: [
    { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/rss.xml' },
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/rssfeedstopstories.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/home/feed' },
  ],
  india: [
    { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/india/rss.xml' },
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/india/rssfeedsection/1564454.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/news/india/feed' },
  ],
  world: [
    { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/international/rss.xml' },
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/world/rssfeedsection/2279793.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/news/world/feed' },
  ],
  business: [
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/business/rssfeedsection/2279786.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/business/feed' },
  ],
  sports: [
    { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/sport/rss.xml' },
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/sports/rssfeedsection/2279790.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/sports/feed' },
  ],
  tech: [
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/tech/rssfeedsection/2279784.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/technology/feed' },
  ],
  entertainment: [
    { name: 'BBC Hindi', url: 'https://feeds.bbci.co.uk/hindi/entertainment/rss.xml' },
    { name: 'Navbharat Times', url: 'https://navbharattimes.indiatimes.com/movie-masti/rssfeedsection/2279791.cms' },
    { name: 'ABP Live', url: 'https://www.abplive.com/entertainment/feed' },
  ],
};

// Fallback sample Hindi headlines shown only during local Vite preview
// when the Cloudflare Pages Function (/api/news) isn't running yet.
export const DEMO_ARTICLES = [
  {
    id: 'demo-1',
    title: 'देश में डिजिटल भुगतान ने रचा नया इतिहास, एक महीने में रिकॉर्ड लेनदेन दर्ज',
    summary: 'ऑनलाइन और यूपीआई भुगतान के बढ़ते उपयोग से छोटे व्यापारियों और ग्राहकों को सीधा लाभ मिल रहा है।',
    source: 'Dainik Aayam Demo',
    category: 'top',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-2',
    title: 'भारतीय अंतरिक्ष अनुसंधान संगठन के नए मिशन की तैयारियां अंतिम चरण में',
    summary: 'वैज्ञानिकों ने बताया कि आगामी प्रक्षेपण से संचार और मौसम की सटीक जानकारी मिलने में मदद होगी।',
    source: 'Dainik Aayam Demo',
    category: 'india',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-3',
    title: 'वैश्विक बाजारों में स्थिरता के संकेत, निवेशकों की नजरें आगामी तिमाही नतीजों पर',
    summary: 'प्रमुख एशियाई और यूरोपीय बाजारों में आज मिला-जुला कारोबार देखने को मिला।',
    source: 'Dainik Aayam Demo',
    category: 'business',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-4',
    title: 'क्रिकेट सीरीज के लिए भारतीय टीम की घोषणा, युवा खिलाड़ियों को मिला मौका',
    summary: 'चयनकर्ताओं ने घरेलू क्रिकेट में शानदार प्रदर्शन करने वाले खिलाड़ियों पर भरोसा जताया है।',
    source: 'Dainik Aayam Demo',
    category: 'sports',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-5',
    title: 'एआई और नई तकनीक से शिक्षा के क्षेत्र में आ रहे बड़े बदलाव',
    summary: 'विशेषज्ञों का मानना है कि स्थानीय भाषाओं में डिजिटल सामग्री से छात्रों को अधिक फायदा होगा।',
    source: 'Dainik Aayam Demo',
    category: 'tech',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-6',
    title: 'हिंदी सिनेमा में नई कहानियों और स्वतंत्र फिल्मकारों की बढ़ती लोकप्रियता',
    summary: 'दर्शक अब अलग तरह के विषयों और मजबूत पटकथा वाली फिल्मों को खूब पसंद कर रहे हैं।',
    source: 'Dainik Aayam Demo',
    category: 'entertainment',
    link: 'https://dainikaayam.com',
    pubDate: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
];
