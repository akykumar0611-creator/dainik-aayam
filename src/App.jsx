import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  LayoutGrid,
  Layers,
  List,
  Moon,
  RefreshCw,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DEMO_ARTICLES_BY_EDITION,
  EDITIONS,
  SITE_CONFIG,
  SOURCES_BY_EDITION,
} from './data/feeds.js';
import { clusterArticles, extractTrendingTopics } from './utils/newsUtils.js';
import NewsChatbot from './components/NewsChatbot.jsx';
import LegalModal, { LEGAL_TABS } from './components/LegalModal.jsx';
import ArticleReaderModal from './components/ArticleReaderModal.jsx';
import { ORIGINAL_ARTICLES } from './data/articles.js';

const STORAGE_BOOKMARKS = 'dainik_aayam_bookmarks';
const STORAGE_READ = 'dainik_aayam_read';
const STORAGE_THEME = 'dainik_aayam_theme';
const STORAGE_VIEW = 'dainik_aayam_view';
const STORAGE_PREFS = 'dainik_aayam_prefs';
const STORAGE_EDITION = 'dainik_aayam_edition';
const STORAGE_LAST_VISIT = 'dainik_aayam_last_visit';

function getDaypartEdition() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning Edition';
  if (hour < 17) return 'Afternoon Edition';
  return 'Evening Edition';
}

const DEFAULT_PREFS = {
  pinnedCategories: ['top', 'india', 'sports'],
  mutedSources: [],
  keywords: [],
};

function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function formatTimeAgo(dateString) {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  if (Number.isNaN(then)) return '';
  const diffMinutes = Math.max(1, Math.floor((now - then) / 60000));
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function buildWhatsAppUrl(article) {
  const text = `${article.title}\n(${article.source})\n\nRead via Dainik Aayam: https://${SITE_CONFIG.domain}\nOriginal: ${article.link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export default function App() {
  const [category, setCategory] = useState('top');
  const [showSaved, setShowSaved] = useState(false);
  const [articles, setArticles] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState('');
  const [hideRead, setHideRead] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [expandedClusters, setExpandedClusters] = useState(() => new Set());
  const [aiSummaries, setAiSummaries] = useState({});
  const [aiLoading, setAiLoading] = useState({});
  const [showPrefsModal, setShowPrefsModal] = useState(false);
  const [activeLegalPage, setActiveLegalPage] = useState(null);
  const [showOriginals, setShowOriginals] = useState(false);
  const [activeOriginalArticle, setActiveOriginalArticle] = useState(null);
  const [keywordInput, setKeywordInput] = useState('');
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  const [previousVisit] = useState(() => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_LAST_VISIT);
    return raw ? Number(raw) : null;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_LAST_VISIT, String(Date.now()));
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const daypartEdition = useMemo(() => getDaypartEdition(), []);

  const [edition, setEdition] = useState(() => {
    if (typeof window === 'undefined') return 'hi';
    const saved = localStorage.getItem(STORAGE_EDITION);
    return saved === 'en' ? 'en' : 'hi';
  });

  const [viewMode, setViewMode] = useState(() => {
    if (typeof window === 'undefined') return 'cards';
    return localStorage.getItem(STORAGE_VIEW) || 'cards';
  });

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem(STORAGE_THEME) || 'light';
  });

  const [bookmarks, setBookmarks] = useState(() => readStorage(STORAGE_BOOKMARKS, []));
  const [readLinks, setReadLinks] = useState(() => readStorage(STORAGE_READ, []));
  const [prefs, setPrefs] = useState(() => ({
    ...DEFAULT_PREFS,
    ...readStorage(STORAGE_PREFS, DEFAULT_PREFS),
  }));

  useEffect(() => {
    localStorage.setItem(STORAGE_EDITION, edition);
  }, [edition]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_VIEW, viewMode);
  }, [viewMode]);

  useEffect(() => {
    writeStorage(STORAGE_BOOKMARKS, bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    writeStorage(STORAGE_READ, readLinks.slice(0, 300));
  }, [readLinks]);

  useEffect(() => {
    writeStorage(STORAGE_PREFS, prefs);
  }, [prefs]);

  const fetchNews = useCallback(
    async (targetCategory, targetEdition) => {
      setLoading(true);
      setUsingDemo(false);
      setExpandedClusters(new Set());
      setVisibleLimit(12);

      try {
        if (targetCategory === 'myfeed') {
          const catsToFetch =
            prefs.pinnedCategories.length > 0 ? prefs.pinnedCategories : ['top'];
          const responses = await Promise.all(
            catsToFetch.map((cat) =>
              fetch(
                `/api/news?edition=${encodeURIComponent(targetEdition)}&category=${encodeURIComponent(cat)}`
              ).then((r) => {
                if (!r.ok) throw new Error('API unavailable');
                return r.json();
              })
            )
          );

          const seen = new Set();
          const merged = [];
          for (const data of responses) {
            for (const item of data.articles || []) {
              if (seen.has(item.link)) continue;
              seen.add(item.link);
              merged.push(item);
            }
          }
          if (merged.length === 0) throw new Error('No articles returned');
          merged.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
          setArticles(clusterArticles(merged));
          setTrending(extractTrendingTopics(merged, 8));
          setUpdatedAt(new Date().toISOString());
        } else {
          const res = await fetch(
            `/api/news?edition=${encodeURIComponent(targetEdition)}&category=${encodeURIComponent(targetCategory)}`
          );
          if (!res.ok) throw new Error('API unavailable');
          const data = await res.json();
          if (!Array.isArray(data.articles) || data.articles.length === 0) {
            throw new Error('No articles returned');
          }
          setArticles(data.articles);
          setTrending(
            Array.isArray(data.trending) && data.trending.length
              ? data.trending
              : extractTrendingTopics(data.articles, 8)
          );
          setUpdatedAt(data.updatedAt || new Date().toISOString());
        }
      } catch {
        const editionDemo = DEMO_ARTICLES_BY_EDITION[targetEdition] || DEMO_ARTICLES_BY_EDITION.hi;
        const filteredDemo =
          targetCategory === 'top' || targetCategory === 'myfeed'
            ? editionDemo
            : editionDemo.filter((item) => item.category === targetCategory);
        const list = filteredDemo.length ? filteredDemo : editionDemo;
        setArticles(clusterArticles(list));
        setTrending(extractTrendingTopics(list, 8));
        setUpdatedAt(new Date().toISOString());
        setUsingDemo(true);
      } finally {
        setLoading(false);
      }
    },
    [prefs.pinnedCategories]
  );

  useEffect(() => {
    if (!showSaved) {
      fetchNews(category, edition);
    }
  }, [category, edition, showSaved, fetchNews]);

  const bookmarkedSet = useMemo(
    () => new Set(bookmarks.map((item) => item.link)),
    [bookmarks]
  );

  const readSet = useMemo(() => new Set(readLinks), [readLinks]);

  const toggleBookmark = (article) => {
    setBookmarks((prev) => {
      const exists = prev.some((item) => item.link === article.link);
      if (exists) return prev.filter((item) => item.link !== article.link);
      return [{ ...article, savedAt: new Date().toISOString() }, ...prev];
    });
  };

  const toggleRead = (link) => {
    setReadLinks((prev) =>
      prev.includes(link) ? prev.filter((l) => l !== link) : [link, ...prev]
    );
  };

  const markAsRead = (link) => {
    setReadLinks((prev) => (prev.includes(link) ? prev : [link, ...prev]));
  };

  const toggleCluster = (id) => {
    setExpandedClusters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExplainArticle = async (article) => {
    const key = article.link;
    if (aiLoading[key]) return;

    // Toggle open/closed if already fetched in this session (saves free AI quota)
    if (aiSummaries[key]?.text) {
      setAiSummaries((prev) => ({
        ...prev,
        [key]: { ...prev[key], open: !prev[key].open },
      }));
      return;
    }

    setAiLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: article.title,
          summary: article.summary || '',
          source: article.source,
          targetLang: 'hi',
        }),
      });
      if (!res.ok) throw new Error('Explain API unavailable');
      const data = await res.json();
      setAiSummaries((prev) => ({
        ...prev,
        [key]: {
          text: data.text || 'Could not generate a quick summary right now.',
          open: true,
        },
      }));
    } catch {
      setAiSummaries((prev) => ({
        ...prev,
        [key]: {
          text: 'On-demand AI summary runs on Cloudflare Workers AI once deployed to dainikaayam.com.',
          open: true,
        },
      }));
    } finally {
      setAiLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  const togglePinnedCategory = (catId) => {
    setPrefs((prev) => {
      const exists = prev.pinnedCategories.includes(catId);
      const next = exists
        ? prev.pinnedCategories.filter((c) => c !== catId)
        : [...prev.pinnedCategories, catId];
      return { ...prev, pinnedCategories: next };
    });
  };

  const toggleMutedSource = (sourceName) => {
    setPrefs((prev) => {
      const exists = prev.mutedSources.includes(sourceName);
      const next = exists
        ? prev.mutedSources.filter((s) => s !== sourceName)
        : [...prev.mutedSources, sourceName];
      return { ...prev, mutedSources: next };
    });
  };

  const addKeyword = (e) => {
    e.preventDefault();
    const cleaned = keywordInput.trim();
    if (!cleaned) return;
    setPrefs((prev) => {
      if (prev.keywords.some((k) => k.toLowerCase() === cleaned.toLowerCase())) {
        return prev;
      }
      return { ...prev, keywords: [...prev.keywords, cleaned] };
    });
    setKeywordInput('');
  };

  const removeKeyword = (kw) => {
    setPrefs((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((k) => k !== kw),
    }));
  };

  const visibleArticles = useMemo(() => {
    let list = showSaved ? bookmarks : articles;

    // Apply muted publishers filter on live feeds
    if (!showSaved && prefs.mutedSources.length > 0) {
      const muted = new Set(prefs.mutedSources);
      list = list.filter((item) => !muted.has(item.source));
    }

    // Apply trending topic filter
    if (!showSaved && activeTopic) {
      const t = activeTopic.toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(t) ||
          (item.summary && item.summary.toLowerCase().includes(t))
      );
    }

    // Apply search query
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.summary && item.summary.toLowerCase().includes(q)) ||
          item.source.toLowerCase().includes(q)
      );
    }

    // Hide already-read stories if enabled
    if (hideRead) {
      list = list.filter((item) => !readSet.has(item.link));
    }

    // In My Feed, float keyword-matched stories to the top
    if (!showSaved && category === 'myfeed' && prefs.keywords.length > 0) {
      const lowerKws = prefs.keywords.map((k) => k.toLowerCase());
      const matchesKw = (item) => {
        const text = `${item.title} ${item.summary || ''}`.toLowerCase();
        return lowerKws.some((kw) => text.includes(kw));
      };
      list = [...list].sort((a, b) => Number(matchesKw(b)) - Number(matchesKw(a)));
    }

    return list;
  }, [
    showSaved,
    bookmarks,
    articles,
    prefs.mutedSources,
    prefs.keywords,
    activeTopic,
    searchQuery,
    hideRead,
    readSet,
    category,
  ]);

  const briefArticles = useMemo(() => {
    if (showSaved) return [];
    const muted = new Set(prefs.mutedSources);
    return articles
      .filter((item) => !muted.has(item.source))
      .slice()
      .sort((a, b) => (b.sourceCount || 1) - (a.sourceCount || 1))
      .slice(0, 10);
  }, [showSaved, articles, prefs.mutedSources]);

  const activeCategoryLabel = showSaved
    ? 'Saved Stories'
    : category === 'myfeed'
      ? 'My Feed'
      : CATEGORIES.find((c) => c.id === category)?.label || 'Top News';

  return (
    <>
      <header className="site-header">
        <div className="container">
          <div className="header-top">
            <div className="brand">
              <a href="/" className="brand-lockup">
                <svg
                  className="brand-logo"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect width="64" height="64" rx="14" fill="var(--accent)" />
                  <path
                    d="M18 19H31C39.284 19 46 24.82 46 32C46 39.18 39.284 45 31 45H18V19Z"
                    stroke="#ffffff"
                    strokeWidth="3.4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M25.5 26H30.5C34.642 26 38 28.686 38 32C38 35.314 34.642 38 30.5 38H25.5V26Z"
                    fill="#ffffff"
                    fillOpacity="0.22"
                  />
                  <circle cx="48" cy="17" r="4.5" fill="#ffffff" />
                </svg>
                <span className="brand-text-wrap">
                  <span className="brand-title">
                    Dainik <span>Aayam</span>
                  </span>
                  <span className="brand-subtitle">
                    {daypartEdition} · {SITE_CONFIG.domain}
                  </span>
                </span>
              </a>
            </div>

            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search news or source..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search news"
              />
            </div>

            <div className="header-actions">
              {installPrompt && (
                <button
                  type="button"
                  className="icon-btn active"
                  onClick={async () => {
                    installPrompt.prompt();
                    await installPrompt.userChoice;
                    setInstallPrompt(null);
                  }}
                  title="Install Dainik Aayam on your phone"
                >
                  <span>Install</span>
                </button>
              )}

              <div className="edition-switch" role="group" aria-label="News edition">
                {EDITIONS.map((ed) => (
                  <button
                    key={ed.id}
                    type="button"
                    className={`edition-btn ${edition === ed.id ? 'active' : ''}`}
                    onClick={() => {
                      setShowSaved(false);
                      setActiveTopic('');
                      setEdition(ed.id);
                    }}
                    title={`Switch to ${ed.name} edition`}
                  >
                    {ed.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPrefsModal(true)}
                aria-label="Customize My Feed"
                title="Customize My Feed"
              >
                <SlidersHorizontal size={15} />
                <span>Customize</span>
              </button>

              <button
                type="button"
                className={`icon-btn ${showSaved ? 'active' : ''}`}
                onClick={() => setShowSaved((prev) => !prev)}
                aria-label="Toggle saved stories"
              >
                <Bookmark size={15} fill={showSaved ? 'currentColor' : 'none'} />
                <span>Saved ({bookmarks.length})</span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => fetchNews(category, edition)}
                disabled={loading || showSaved}
                aria-label="Refresh feed"
                title="Refresh feed"
              >
                <RefreshCw size={15} className={loading ? 'spin' : ''} />
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label="Toggle light and dark theme"
                title="Toggle theme"
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            </div>
          </div>

          <nav className="nav-bar" aria-label="News categories">
            <button
              type="button"
              className={`tab-btn ${!showSaved && !showOriginals && category === 'myfeed' ? 'active' : ''}`}
              onClick={() => {
                setShowSaved(false);
                setShowOriginals(false);
                setActiveTopic('');
                setCategory('myfeed');
              }}
            >
              <Sparkles size={14} />
              My Feed
            </button>

            <button
              type="button"
              className={`tab-btn ${showOriginals && !showSaved ? 'active' : ''}`}
              onClick={() => {
                setShowSaved(false);
                setShowOriginals(true);
                setActiveTopic('');
              }}
            >
              <BookOpen size={14} />
              Originals
            </button>

            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`tab-btn ${!showSaved && !showOriginals && category === cat.id ? 'active' : ''}`}
                onClick={() => {
                  setShowSaved(false);
                  setShowOriginals(false);
                  setActiveTopic('');
                  setCategory(cat.id);
                }}
              >
                {cat.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {showOriginals && !showSaved ? (
          <section aria-label="Dainik Aayam Originals">
            <div className="meta-bar">
              <div className="meta-left">
                <h1 className="meta-title">Dainik Aayam Originals</h1>
                <span className="meta-status">
                  {ORIGINAL_ARTICLES.length} original explainers &amp; guides
                </span>
              </div>
            </div>

            <div className="news-grid">
              {ORIGINAL_ARTICLES.map((art) => (
                <article key={art.id} className="news-card original-card">
                  <div>
                    <div className="card-top">
                      <div className="card-badges">
                        <span className="source-badge">{art.tag}</span>
                        <span className="coverage-badge">
                          · {art.language === 'hi' ? 'Hindi' : 'English'}
                        </span>
                      </div>
                      <span className="time-label">{art.readTime}</span>
                    </div>

                    <h2 className="card-headline hindi-text">
                      <button
                        type="button"
                        className="original-title-btn"
                        onClick={() => setActiveOriginalArticle(art)}
                      >
                        {art.title}
                      </button>
                    </h2>

                    <p className="card-summary hindi-text">{art.summary}</p>
                  </div>

                  <div className="card-footer">
                    <button
                      type="button"
                      className="read-link original-read-btn"
                      onClick={() => setActiveOriginalArticle(art)}
                    >
                      Read full article →
                    </button>
                    <span className="time-label">{art.date}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
        <>
        {/* Returning Reader Catch-Up Banner */}
        {!showSaved &&
          !loading &&
          !bannerDismissed &&
          previousVisit &&
          (() => {
            const newCount = articles.filter((a) => {
              const t = new Date(a.pubDate).getTime();
              return !Number.isNaN(t) && t > previousVisit;
            }).length;
            if (newCount === 0) return null;
            return (
              <div className="return-banner" role="status">
                <span>
                  Welcome back — <strong>{newCount} new {newCount === 1 ? 'story' : 'stories'}</strong> since your last visit.
                </span>
                <button
                  type="button"
                  className="return-banner-close"
                  onClick={() => setBannerDismissed(true)}
                  aria-label="Dismiss"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })()}

        {/* Subtle Editorial Trending Line */}
        {!showSaved && trending.length > 0 && (
          <div className="trending-bar" aria-label="Trending topics">
            <span className="trending-label">
              <Flame size={12} /> Trending
            </span>
            {trending.slice(0, 7).map((topic) => (
              <button
                key={topic.term}
                type="button"
                className={`topic-pill hindi-text ${activeTopic === topic.term ? 'active' : ''}`}
                onClick={() =>
                  setActiveTopic((prev) => (prev === topic.term ? '' : topic.term))
                }
              >
                #{topic.term}
              </button>
            ))}
          </div>
        )}

        {/* Editorial Hero Lead Story + Top Picks */}
        {!showSaved &&
          !loading &&
          !activeTopic &&
          !searchQuery.trim() &&
          visibleArticles.length >= 5 && (() => {
            const lead = visibleArticles[0];
            const sidePicks = visibleArticles.slice(1, 4);
            const leadSaved = bookmarkedSet.has(lead.link);
            return (
              <section className="hero-section" aria-label="Lead story">
                <article className="hero-lead">
                  <div>
                    <div className="hero-kicker">
                      <span>{lead.source}</span>
                      {lead.sourceCount > 1 && (
                        <span>· {lead.sourceCount} sources</span>
                      )}
                      <span className="hero-kicker-muted">
                        · {formatTimeAgo(lead.pubDate)}
                      </span>
                    </div>

                    <h1 className="hero-headline hindi-text">
                      <a
                        href={lead.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markAsRead(lead.link)}
                      >
                        {lead.title}
                      </a>
                    </h1>

                    {lead.summary && (
                      <p className="hero-summary hindi-text">{lead.summary}</p>
                    )}

                    {aiSummaries[lead.link]?.open && (
                      <div className="ai-brief-box hindi-text" style={{ marginBottom: 14 }}>
                        <p>{aiSummaries[lead.link].text}</p>
                        <span className="ai-brief-credit">
                          AI summary of headline · Credit: {lead.source}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="card-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <a
                        href={lead.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="read-link"
                        onClick={() => markAsRead(lead.link)}
                      >
                        Read full story <ExternalLink size={13} />
                      </a>
                      <button
                        type="button"
                        className={`compare-toggle ai-explain-btn ${aiSummaries[lead.link]?.open ? 'active' : ''}`}
                        onClick={() => toggleExplainArticle(lead)}
                        disabled={Boolean(aiLoading[lead.link])}
                      >
                        <Sparkles size={12} />
                        {aiLoading[lead.link]
                          ? 'Summarizing...'
                          : edition === 'en'
                            ? 'In Simple Hindi'
                            : 'Explain Simply'}
                      </button>
                    </div>

                    <div className="card-actions">
                      <a
                        href={buildWhatsAppUrl(lead)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn wa"
                        aria-label="Share on WhatsApp"
                        title="Share on WhatsApp"
                      >
                        <Share2 size={14} />
                      </a>
                      <button
                        type="button"
                        className={`action-btn ${leadSaved ? 'saved' : ''}`}
                        onClick={() => toggleBookmark(lead)}
                        aria-label={leadSaved ? 'Remove bookmark' : 'Save story'}
                        title={leadSaved ? 'Remove bookmark' : 'Save story'}
                      >
                        <Bookmark size={14} fill={leadSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                </article>

                <aside className="hero-side" aria-label="Top picks">
                  <div className="hero-side-label">Top Picks</div>
                  {sidePicks.map((item) => {
                    const isRead = readSet.has(item.link);
                    return (
                      <article
                        key={`side-${item.link}`}
                        className={`hero-side-item ${isRead ? 'is-read' : ''}`}
                      >
                        <div className="hero-side-meta">
                          <span>{item.source}</span>
                          <span>·</span>
                          <span>{formatTimeAgo(item.pubDate)}</span>
                        </div>
                        <h2 className="hero-side-title hindi-text">
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markAsRead(item.link)}
                          >
                            {item.title}
                          </a>
                        </h2>
                      </article>
                    );
                  })}
                </aside>
              </section>
            );
          })()}

        {/* Collapsed 5-Minute Daily Brief Strip */}
        {!showSaved &&
          (category === 'top' || category === 'myfeed') &&
          !loading &&
          !activeTopic &&
          !searchQuery.trim() &&
          briefArticles.length >= 3 && (
            <section className="brief-card" aria-label="5-minute daily brief">
              <button
                type="button"
                className="brief-header"
                onClick={() => setBriefOpen((prev) => !prev)}
                aria-expanded={briefOpen}
              >
                <span className="brief-title-group">
                  <span className="brief-title">5-Minute Daily Brief</span>
                  <span className="brief-badge">Top {briefArticles.length} most-covered stories · ~2 min scan</span>
                </span>
                {briefOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>

              {briefOpen && (
                <ol className="brief-list">
                  {briefArticles.map((item, idx) => {
                    const isRead = readSet.has(item.link);
                    return (
                      <li
                        key={`brief-${item.link}`}
                        className={`brief-item ${isRead ? 'is-read' : ''}`}
                      >
                        <span className="brief-num">{idx + 1}</span>
                        <div className="brief-body">
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="brief-link hindi-text"
                            onClick={() => markAsRead(item.link)}
                          >
                            {item.title}
                          </a>
                          <div className="brief-meta">
                            <span>{item.source}</span>
                            {item.sourceCount > 1 && (
                              <span>· {item.sourceCount} sources</span>
                            )}
                            <span>· {formatTimeAgo(item.pubDate)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`action-btn ${isRead ? 'read-done' : ''}`}
                          onClick={() => toggleRead(item.link)}
                          title={isRead ? 'Mark as unread' : 'Mark as read'}
                        >
                          <Check size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          )}

        {/* Section Toolbar */}
        <div className="meta-bar">
          <div className="meta-left">
            <h1 className="meta-title">{activeCategoryLabel}</h1>
            <span className="meta-status">
              {visibleArticles.length} stories
              {updatedAt && !showSaved && ` · Updated ${formatTimeAgo(updatedAt) || 'just now'}`}
            </span>
          </div>

          <div className="toolbar">
            <button
              type="button"
              className={`pill-toggle ${hideRead ? 'active' : ''}`}
              onClick={() => setHideRead((prev) => !prev)}
            >
              <Check size={13} />
              {hideRead ? 'Unread Only' : 'Hide Read'}
            </button>

            <div className="view-switch" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Card view"
              >
                <LayoutGrid size={13} /> Cards
              </button>
              <button
                type="button"
                className={`view-btn ${viewMode === 'compact' ? 'active' : ''}`}
                onClick={() => setViewMode('compact')}
                title="Compact scanner view"
              >
                <List size={13} /> List
              </button>
            </div>
          </div>
        </div>

        {activeTopic && (
          <div className="active-filter-row">
            <span>
              Filtering by trending topic: <strong className="hindi-text">#{activeTopic}</strong>
            </span>
            <button
              type="button"
              className="clear-filter-btn"
              onClick={() => setActiveTopic('')}
            >
              Clear ×
            </button>
          </div>
        )}

        {usingDemo && !showSaved && (
          <div className="notice-banner">
            Showing sample Hindi headlines for local preview. Once deployed to Cloudflare,
            live RSS feeds load automatically via <code>/api/news</code>.
          </div>
        )}

        {loading && !showSaved ? (
          <div className="news-grid" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="skeleton-card" />
            ))}
          </div>
        ) : visibleArticles.length === 0 ? (
          <div className="empty-state">
            <h3>{showSaved ? 'No saved stories yet' : 'No matching stories found'}</h3>
            <p>
              {showSaved
                ? 'Click Save on any news card to bookmark it here.'
                : 'Try clearing filters, switching categories, or customizing your sources.'}
            </p>
          </div>
        ) : viewMode === 'compact' ? (
          /* 5. Compact Scanner View */
          <section className="compact-list" aria-label="Compact news list">
            {visibleArticles.map((article) => {
              const isSaved = bookmarkedSet.has(article.link);
              const isRead = readSet.has(article.link);
              return (
                <div
                  key={article.id || article.link}
                  className={`compact-row ${isRead ? 'is-read' : ''}`}
                >
                  <div className="compact-main">
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="compact-title hindi-text"
                      onClick={() => markAsRead(article.link)}
                    >
                      {article.title}
                    </a>
                    <div className="compact-meta">
                      <span className="source-badge">{article.source}</span>
                      {article.sourceCount > 1 && (
                        <span className="coverage-badge">
                          <Layers size={11} /> {article.sourceCount} sources
                        </span>
                      )}
                      <span>{formatTimeAgo(article.pubDate)}</span>
                    </div>
                  </div>

                  <div className="card-actions">
                    <a
                      href={buildWhatsAppUrl(article)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-btn wa"
                      title="Share on WhatsApp"
                    >
                      <Share2 size={14} />
                    </a>
                    <button
                      type="button"
                      className={`action-btn ${isRead ? 'read-done' : ''}`}
                      onClick={() => toggleRead(article.link)}
                      title={isRead ? 'Mark unread' : 'Mark read'}
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className={`action-btn ${isSaved ? 'saved' : ''}`}
                      onClick={() => toggleBookmark(article)}
                      title={isSaved ? 'Remove bookmark' : 'Save story'}
                    >
                      <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          /* Card View — Calm 2-Column Editorial Feed */
          (() => {
            const showHero =
              !showSaved && !loading && !activeTopic && !searchQuery.trim() && visibleArticles.length >= 5;
            const feedArticles = showHero ? visibleArticles.slice(4) : visibleArticles;
            const displayedArticles = feedArticles.slice(0, visibleLimit);
            const hasMore = feedArticles.length > visibleLimit;

            return (
              <>
                <section className="news-grid" aria-label="News articles">
                  {displayedArticles.map((article) => {
                    const id = article.id || article.link;
                    const isSaved = bookmarkedSet.has(article.link);
                    const isRead = readSet.has(article.link);
                    const related = Array.isArray(article.related) ? article.related : [];
                    const isExpanded = expandedClusters.has(id);

                    return (
                      <article
                        key={id}
                        className={`news-card ${isRead ? 'is-read' : ''}`}
                      >
                        <div>
                          <div className="card-top">
                            <div className="card-badges">
                              <span className="source-badge">{article.source}</span>
                              {article.sourceCount > 1 && (
                                <span className="coverage-badge">
                                  · {article.sourceCount} sources
                                </span>
                              )}
                            </div>
                            <span className="time-label">{formatTimeAgo(article.pubDate)}</span>
                          </div>

                          <h2 className="card-headline hindi-text">
                            <a
                              href={article.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => markAsRead(article.link)}
                            >
                              {article.title}
                            </a>
                          </h2>

                          {article.summary && (
                            <p className="card-summary hindi-text">{article.summary}</p>
                          )}

                          <div className="card-inline-tools">
                            <button
                              type="button"
                              className={`compare-toggle ai-explain-btn ${aiSummaries[article.link]?.open ? 'active' : ''}`}
                              onClick={() => toggleExplainArticle(article)}
                              disabled={Boolean(aiLoading[article.link])}
                            >
                              <Sparkles size={12} />
                              {aiLoading[article.link]
                                ? 'Summarizing...'
                                : edition === 'en'
                                  ? 'Simple Hindi'
                                  : 'Explain'}
                            </button>

                            {related.length > 0 && (
                              <button
                                type="button"
                                className="compare-toggle"
                                onClick={() => toggleCluster(id)}
                              >
                                <Layers size={12} />
                                {related.length + 1} perspectives
                                {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              </button>
                            )}
                          </div>

                          {aiSummaries[article.link]?.open && (
                            <div className="ai-brief-box hindi-text">
                              <p>{aiSummaries[article.link].text}</p>
                              <span className="ai-brief-credit">
                                AI summary · Credit: {article.source}
                              </span>
                            </div>
                          )}

                          {related.length > 0 && isExpanded && (
                            <div className="compare-list">
                              {related.map((rel) => (
                                <div key={rel.link} className="compare-item">
                                  <a
                                    href={rel.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hindi-text"
                                    onClick={() => markAsRead(rel.link)}
                                  >
                                    {rel.title}
                                  </a>
                                  <span className="compare-item-meta">
                                    {rel.source} · {formatTimeAgo(rel.pubDate)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="card-footer">
                          <a
                            href={article.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="read-link"
                            onClick={() => markAsRead(article.link)}
                          >
                            Read story <ExternalLink size={12} />
                          </a>

                          <div className="card-actions">
                            <a
                              href={buildWhatsAppUrl(article)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="action-btn wa"
                              aria-label="Share on WhatsApp"
                              title="Share on WhatsApp"
                            >
                              <Share2 size={14} />
                            </a>

                            <button
                              type="button"
                              className={`action-btn ${isRead ? 'read-done' : ''}`}
                              onClick={() => toggleRead(article.link)}
                              aria-label={isRead ? 'Mark as unread' : 'Mark as read'}
                              title={isRead ? 'Mark as unread' : 'Mark as read'}
                            >
                              <Check size={14} />
                            </button>

                            <button
                              type="button"
                              className={`action-btn ${isSaved ? 'saved' : ''}`}
                              onClick={() => toggleBookmark(article)}
                              aria-label={isSaved ? 'Remove bookmark' : 'Save story'}
                              title={isSaved ? 'Remove bookmark' : 'Save story'}
                            >
                              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </section>

                {hasMore && (
                  <div className="load-more-wrap">
                    <button
                      type="button"
                      className="load-more-btn"
                      onClick={() => setVisibleLimit((prev) => prev + 12)}
                    >
                      Load more stories ({feedArticles.length - visibleLimit} remaining)
                    </button>
                  </div>
                )}
              </>
            );
          })()
        )}
        </>
        )}
      </main>

      {/* 6. Personal "My Feed" Customization Modal */}
      {showPrefsModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowPrefsModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Customize My Feed"
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Customize My Feed</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPrefsModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-section">
              <div className="modal-section-title">Pinned Categories (for My Feed)</div>
              <div className="chip-group">
                {CATEGORIES.map((cat) => {
                  const active = prefs.pinnedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`pref-chip ${active ? 'active' : ''}`}
                      onClick={() => togglePinnedCategory(cat.id)}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="modal-section">
              <div className="modal-section-title">
                Publishers ({edition === 'en' ? 'Global English' : 'Hindi'} — click to mute/unmute)
              </div>
              <div className="chip-group">
                {(SOURCES_BY_EDITION[edition] || []).map((source) => {
                  const isMuted = prefs.mutedSources.includes(source);
                  return (
                    <button
                      key={source}
                      type="button"
                      className={`pref-chip ${!isMuted ? 'active' : ''}`}
                      onClick={() => toggleMutedSource(source)}
                    >
                      {isMuted ? `Muted: ${source}` : source}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="modal-section">
              <div className="modal-section-title">Follow Keywords (prioritized in My Feed)</div>
              <form className="kw-form" onSubmit={addKeyword}>
                <input
                  type="text"
                  className="kw-input"
                  placeholder="e.g. क्रिकेट, बजट, AI"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                />
                <button type="submit" className="kw-add-btn">
                  Add
                </button>
              </form>
              <div className="chip-group">
                {prefs.keywords.map((kw) => (
                  <span key={kw} className="kw-tag hindi-text">
                    {kw}
                    <button
                      type="button"
                      className="kw-remove"
                      onClick={() => removeKeyword(kw)}
                      aria-label={`Remove ${kw}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
              All preferences are saved privately in your browser — no account or login
              required.
            </p>
          </div>
        </div>
      )}

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-links">
            <strong>
              © {new Date().getFullYear()} {SITE_CONFIG.name}
            </strong>
            {LEGAL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="footer-link-btn"
                onClick={() => setActiveLegalPage(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="footer-disclaimer">
            Disclaimer: {SITE_CONFIG.name} is an independent Hindi &amp; Global English
            news aggregator. All headlines and brief summaries are sourced from publicly
            available RSS feeds and belong to their respective publishers. Every story
            links directly to the original article. Publishers requesting removal may
            contact <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>.
          </p>
        </div>
      </footer>

      <LegalModal
        activePage={activeLegalPage}
        onSelectPage={setActiveLegalPage}
        onClose={() => setActiveLegalPage(null)}
      />

      <ArticleReaderModal
        article={activeOriginalArticle}
        onClose={() => setActiveOriginalArticle(null)}
      />

      <NewsChatbot
        articles={visibleArticles}
        edition={edition}
        categoryLabel={activeCategoryLabel}
      />
    </>
  );
}
