import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Bookmark,
  ExternalLink,
  Moon,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react';
import { CATEGORIES, DEMO_ARTICLES, SITE_CONFIG } from './data/feeds.js';

const STORAGE_BOOKMARKS = 'dainik_aayam_bookmarks';
const STORAGE_THEME = 'dainik_aayam_theme';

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

export default function App() {
  const [category, setCategory] = useState('top');
  const [showSaved, setShowSaved] = useState(false);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem(STORAGE_THEME) || 'light';
  });

  const [bookmarks, setBookmarks] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(STORAGE_BOOKMARKS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  const fetchNews = useCallback(async (targetCategory) => {
    setLoading(true);
    setUsingDemo(false);
    try {
      const res = await fetch(`/api/news?category=${encodeURIComponent(targetCategory)}`);
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      if (!Array.isArray(data.articles) || data.articles.length === 0) {
        throw new Error('No articles returned');
      }
      setArticles(data.articles);
      setUpdatedAt(data.updatedAt || new Date().toISOString());
    } catch {
      // Local dev preview fallback when Cloudflare Pages Function isn't active
      const filteredDemo =
        targetCategory === 'top'
          ? DEMO_ARTICLES
          : DEMO_ARTICLES.filter((item) => item.category === targetCategory);
      setArticles(filteredDemo.length ? filteredDemo : DEMO_ARTICLES);
      setUpdatedAt(new Date().toISOString());
      setUsingDemo(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!showSaved) {
      fetchNews(category);
    }
  }, [category, showSaved, fetchNews]);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((item) => item.link)),
    [bookmarks]
  );

  const toggleBookmark = (article) => {
    setBookmarks((prev) => {
      const exists = prev.some((item) => item.link === article.link);
      if (exists) {
        return prev.filter((item) => item.link !== article.link);
      }
      return [{ ...article, savedAt: new Date().toISOString() }, ...prev];
    });
  };

  const visibleArticles = useMemo(() => {
    const sourceList = showSaved ? bookmarks : articles;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sourceList;
    return sourceList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.summary && item.summary.toLowerCase().includes(q)) ||
        item.source.toLowerCase().includes(q)
    );
  }, [showSaved, bookmarks, articles, searchQuery]);

  const activeCategoryLabel = showSaved
    ? 'Saved Stories'
    : CATEGORIES.find((c) => c.id === category)?.label || 'Top News';

  return (
    <>
      <header className="site-header">
        <div className="container">
          <div className="header-top">
            <div className="brand">
              <a href="/" className="brand-title">
                Dainik <span>Aayam</span>
              </a>
              <span className="brand-subtitle">
                {SITE_CONFIG.tagline} · {SITE_CONFIG.domain}
              </span>
            </div>

            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search Hindi news or source..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search news"
              />
            </div>

            <div className="header-actions">
              <button
                type="button"
                className={`icon-btn ${showSaved ? 'active' : ''}`}
                onClick={() => setShowSaved((prev) => !prev)}
                aria-label="Toggle saved stories"
              >
                <Bookmark size={16} fill={showSaved ? 'currentColor' : 'none'} />
                <span>Saved ({bookmarks.length})</span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => fetchNews(category)}
                disabled={loading || showSaved}
                aria-label="Refresh feed"
                title="Refresh feed"
              >
                <RefreshCw size={16} className={loading ? 'spin' : ''} />
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label="Toggle light and dark theme"
                title="Toggle theme"
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            </div>
          </div>

          <nav className="nav-bar" aria-label="News categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`tab-btn ${!showSaved && category === cat.id ? 'active' : ''}`}
                onClick={() => {
                  setShowSaved(false);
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
        <div className="meta-bar">
          <h1 className="meta-title">{activeCategoryLabel}</h1>
          <div className="meta-status">
            <span>{visibleArticles.length} stories</span>
            {updatedAt && !showSaved && (
              <span>· Updated {formatTimeAgo(updatedAt) || 'just now'}</span>
            )}
          </div>
        </div>

        {usingDemo && !showSaved && (
          <div className="notice-banner">
            Showing sample Hindi headlines for local preview. Once deployed to Cloudflare
            Pages, live RSS feeds will load automatically via <code>/api/news</code>.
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
                ? 'Click the Save button on any news card to bookmark it here.'
                : 'Try a different search term or switch categories.'}
            </p>
          </div>
        ) : (
          <section className="news-grid" aria-label="News articles">
            {visibleArticles.map((article) => {
              const isSaved = bookmarkedIds.has(article.link);
              return (
                <article key={article.id || article.link} className="news-card">
                  <div>
                    <div className="card-top">
                      <span className="source-badge">{article.source}</span>
                      <span className="time-label">{formatTimeAgo(article.pubDate)}</span>
                    </div>

                    <h2 className="card-headline hindi-text" style={{ marginTop: 10 }}>
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {article.title}
                      </a>
                    </h2>

                    {article.summary && (
                      <p className="card-summary hindi-text" style={{ marginTop: 8 }}>
                        {article.summary}
                      </p>
                    )}
                  </div>

                  <div className="card-footer">
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="read-link"
                    >
                      Read full story <ExternalLink size={14} />
                    </a>

                    <button
                      type="button"
                      className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
                      onClick={() => toggleBookmark(article)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save story'}
                    >
                      <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-links">
            <strong>
              © {new Date().getFullYear()} {SITE_CONFIG.name}
            </strong>
            <a href={`mailto:${SITE_CONFIG.contactEmail}`}>
              Source Removal / Contact ({SITE_CONFIG.contactEmail})
            </a>
          </div>
          <p className="footer-disclaimer">
            Disclaimer: Dainik Aayam is an independent Hindi news aggregator. All
            headlines and brief summaries are sourced from publicly available RSS feeds
            and belong to their respective publishers. Every story links directly to the
            original article. Publishers who wish to be removed may contact us at{' '}
            {SITE_CONFIG.contactEmail}.
          </p>
        </div>
      </footer>
    </>
  );
}
