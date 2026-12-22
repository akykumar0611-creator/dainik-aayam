// Dainik Aayam — Original In-Depth Articles (₹0/month, stored right in GitHub).
// How to publish a new article:
// 1. Copy one object below and paste it at the TOP of the list.
// 2. Update id (short URL-friendly slug), topic, language ('hi' or 'en'), title, summary, date, readTime, body, highlights, and sources.
//    Optional image fields: image ('/images/photo.jpg'), imageCredit ('Photo: Name / Unsplash').
// 3. Commit on GitHub (or paste your draft in chat) — Cloudflare auto-updates dainikaayam.com!

export const ARTICLES = [
  {
    id: 'quiet-journalism-in-noisy-internet',
    topic: 'explainers',
    language: 'en',
    tag: 'Editorial',
    title: 'Why Slow, In-Depth Reading Beats Endless Breaking News Alerts',
    summary:
      'In an internet built for constant outrage and ten-second headlines, spending ten calm minutes on one well-structured explainer changes how clearly you understand the world.',
    author: 'Dainik Aayam Editorial',
    date: '2026-12-22',
    readTime: '4 min read',
    featured: true,
    body: [
      'Most modern news websites compete on speed rather than clarity. Push notifications fire every few minutes, identical stories are rewritten across dozens of portals, and the reader is left with plenty of noise but very little context.',
      'In-depth reading flips that equation. Instead of chasing fifty disconnected fragments, one carefully structured article explains what happened, why it matters, what the background is, and which primary sources verify the facts.',
      'That is the idea behind Dainik Aayam: fewer pieces, more depth, zero pop-up clutter, and honest citations on every story. Whether you read in Hindi or English, the goal is simple — you should leave smarter and calmer than when you opened the page.',
    ],
    highlights: [
      'Depth and context outlast breaking-news noise.',
      'Every Dainik Aayam article cites verifiable, public references.',
      'Reading one strong explainer a day builds clearer judgment than skimming 50 alerts.',
    ],
    sources: [
      { label: 'Dainik Aayam Editorial Policy', url: 'https://dainikaayam.com' },
    ],
  },
  {
    id: 'how-digital-india-payments-work',
    topic: 'india',
    language: 'hi',
    tag: 'India',
    title: 'UPI और डिजिटल भुगतान ने आम भारतीय के रोज़मर्रा के लेनदेन को कैसे बदला',
    summary:
      'सब्जी की दुकान से लेकर ऑनलाइन सेवाओं तक, भारत के रीयल-टाइम भुगतान मॉडल की आसान शब्दों में पूरी समझ।',
    author: 'Dainik Aayam Editorial',
    date: '2026-12-21',
    readTime: '5 min read',
    body: [
      'कुछ साल पहले तक किसी को तुरंत पैसे भेजने के लिए बैंक खाते का नंबर, IFSC कोड या नकदी की ज़रूरत पड़ती थी। आज केवल एक QR कोड स्कैन करके या मोबाइल नंबर डालकर कुछ ही सेकंड में सुरक्षित भुगतान हो जाता है।',
      'यूनिफाइड पेमेंट्स इंटरफेस (UPI) की सबसे बड़ी ताकत इसकी सरलता और कम लागत है। एक ही ऐप से कई बैंक खातों को जोड़ा जा सकता है, और छोटे से छोटे व्यापारी के लिए भी डिजिटल भुगतान लेना आसान हो गया है।',
      'हालांकि सुविधा के साथ सतर्कता भी ज़रूरी है। किसी भी अज्ञात लिंक पर क्लिक न करना, अपना UPI पिन कभी साझा न करना, और भुगतान से पहले प्राप्तकर्ता का नाम जांचना डिजिटल सुरक्षा की सबसे अहम आदतें हैं।',
    ],
    highlights: [
      'UPI ने छोटे व्यापारियों और ग्राहकों दोनों के लिए भुगतान को तुरंत और आसान बनाया।',
      'पैसे प्राप्त करने के लिए कभी भी UPI पिन डालने की ज़रूरत नहीं होती।',
      'बड़े या अनजान लेनदेन से पहले प्राप्तकर्ता का नाम और राशि ध्यान से जांचें।',
    ],
    sources: [
      { label: 'NPCI — Unified Payments Interface', url: 'https://www.npci.org.in/what-we-do/upi/product-overview' },
      { label: 'Reserve Bank of India — Consumer Awareness', url: 'https://www.rbi.org.in' },
    ],
  },
  {
    id: 'understanding-inflation-everyday-life',
    topic: 'economy',
    language: 'en',
    tag: 'Economy',
    title: 'How Inflation Quietly Affects Your Monthly Budget — and What You Can Track',
    summary:
      'A practical, jargon-free guide to understanding CPI inflation, interest rates, and why grocery bills often feel different from headline economic numbers.',
    author: 'Dainik Aayam Editorial',
    date: '2026-12-20',
    readTime: '5 min read',
    body: [
      'Inflation simply measures how quickly average prices rise over time. When headline inflation is reported at a certain percentage, it reflects a weighted basket of goods and services — including food, housing, fuel, healthcare, and education.',
      'That is why your personal experience can differ sharply from the national average. A household spending heavily on fresh vegetables or school fees may feel price changes far more strongly than someone whose biggest expense is a fixed-rate loan.',
      'Watching two simple indicators — retail food inflation and central bank interest rate decisions — gives most families a clear picture of what to expect for savings returns, EMIs, and everyday expenses.',
    ],
    highlights: [
      'Headline inflation tracks an average basket; every household has its own personal inflation rate.',
      'Central banks raise or lower interest rates mainly to keep long-term inflation predictable.',
      'Comparing annual price trends is more reliable than reacting to one month of data.',
    ],
    sources: [
      { label: 'Reserve Bank of India — Monetary Policy', url: 'https://www.rbi.org.in' },
      { label: 'Ministry of Statistics and Programme Implementation', url: 'https://www.mospi.gov.in' },
    ],
  },
  {
    id: 'ai-basics-hindi-guide',
    topic: 'tech',
    language: 'hi',
    tag: 'Tech & AI',
    title: 'आर्टिफिशियल इंटेलिजेंस (AI) क्या है और आम लोगों के काम कैसे आ रहा है',
    summary:
      'बिना कठिन तकनीकी शब्दों के समझिए कि आधुनिक AI कैसे सीखता है, इसकी सीमाएँ क्या हैं, और इसे समझदारी से कैसे इस्तेमाल करें।',
    author: 'Dainik Aayam Editorial',
    date: '2026-12-19',
    readTime: '4 min read',
    body: [
      'आजकल हर जगह आर्टिफिशियल इंटेलिजेंस या AI की चर्चा है। आसान भाषा में कहें तो AI ऐसे कंप्यूटर सिस्टम हैं जो बड़ी मात्रा में डेटा से पैटर्न पहचानकर लिखने, अनुवाद करने, जानकारी संक्षिप्त करने और सवालों के जवाब देने जैसे काम कर सकते हैं।',
      'शिक्षा, स्वास्थ्य, खेती और छोटे व्यवसायों में AI का उपयोग तेजी से बढ़ रहा है — उदाहरण के लिए कठिन विषय को सरल भाषा में समझना, दस्तावेज़ों का सारांश बनाना, या अलग-अलग भाषाओं में संवाद करना।',
      'लेकिन AI हमेशा 100% सही नहीं होता। कभी-कभी यह आत्मविश्वास के साथ गलत जानकारी भी दे सकता है। इसलिए स्वास्थ्य, कानून, पैसे या ताज़ा खबरों से जुड़े मामलों में हमेशा आधिकारिक स्रोतों से पुष्टि करना ज़रूरी है।',
    ],
    highlights: [
      'AI एक सहायक उपकरण है, अंतिम निर्णय या तथ्य-जांच का विकल्प नहीं।',
      'सरल भाषा में सीखने, अनुवाद और काम को तेज़ करने में यह सबसे उपयोगी है।',
      'महत्वपूर्ण तथ्यों की पुष्टि हमेशा विश्वसनीय और आधिकारिक स्रोतों से करें।',
    ],
    sources: [
      { label: 'Digital India — Emerging Technologies', url: 'https://www.digitalindia.gov.in' },
    ],
  },
  {
    id: 'spotting-misinformation-online',
    topic: 'world',
    language: 'en',
    tag: 'World',
    title: 'Five Quick Checks to Spot Misinformation Before You Share Anything Online',
    summary:
      'Old photos, cropped videos, and emotional captions spread faster than corrections. Here is a 60-second checklist anyone can use.',
    author: 'Dainik Aayam Editorial',
    date: '2026-12-18',
    readTime: '3 min read',
    body: [
      'Most false claims shared online are not sophisticated fakes — they are often old images given a new caption, short video clips taken out of context, or exaggerated headlines designed to trigger anger or fear.',
      'Before forwarding a viral message, pausing for sixty seconds usually reveals the truth. Check who originally published it, look for a date stamp, search the exact claim to see if independent outlets confirm it, and verify whether an official source has issued a statement.',
      'Building this small habit protects both your own judgment and the people in your family and work groups who trust what you share.',
    ],
    highlights: [
      'Pause when a headline feels designed to make you angry or urgent.',
      'Check the date — old photos and videos are frequently recycled as breaking news.',
      'Confirm major claims using at least one primary or official source.',
    ],
    sources: [
      { label: 'Press Information Bureau — Fact Check', url: 'https://factcheck.pib.gov.in' },
    ],
  },
];
