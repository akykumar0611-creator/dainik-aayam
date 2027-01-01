import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Link2,
  Moon,
  Search,
  Share2,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { GLOBAL_TOPICS, SITE_CONFIG, TOPIC_LABELS } from './data/siteConfig.js';
import { ARTICLES } from './data/articles.js';
import LegalModal, { LEGAL_TABS } from './components/LegalModal.jsx';
import ArticleReaderModal from './components/ArticleReaderModal.jsx';
import NewsChatbot from './components/NewsChatbot.jsx';
import FiveNumbersStrip from './components/FiveNumbersStrip.jsx';
import ReferenceDesk from './components/ReferenceDesk.jsx';

const STORAGE_BOOKMARKS = 'dainik_aayam_saved_articles';
const STORAGE_THEME = 'dainik_aayam_theme';

function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getFormattedDate() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return '';
  }
}

function getArticleUrl(article) {
  return `https://${SITE_CONFIG.domain}/?article=${encodeURIComponent(article.id)}`;
}

function buildWhatsAppUrl(article) {
  const text = `${article.title}\n\nRead on ${SITE_CONFIG.name}: ${getArticleUrl(article)}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function formatShortDate(isoDate) {
  if (!isoDate) return '';
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(y, (m || 1) - 1, d || 1));
  } catch {
    return isoDate;
  }
}

const PAGE_SIZE = 12;

export default function App() {
  const [topic, setTopic] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showSaved, setShowSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeLegalPage, setActiveLegalPage] = useState(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    return page && LEGAL_TABS.some((t) => t.id === page) ? page : null;
  });
  const [activeArticle, setActiveArticle] = useState(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('article');
    return id ? ARTICLES.find((a) => a.id === id) || null : null;
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [topic, dateFilter, showSaved, searchQuery]);

  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return localStorage.getItem(STORAGE_THEME) || 'light';
  });

  const [savedIds, setSavedIds] = useState(() => readStorage(STORAGE_BOOKMARKS, []));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(savedIds));
    } catch {
      // ignore quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Keep browser URL in sync so every article has a real shareable link (?article=...)
  const openArticle = (article) => {
    setActiveArticle(article);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('article', article.id);
      window.history.pushState({ articleId: article.id }, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const openArticleById = (id) => {
    const found = ARTICLES.find((a) => a.id === id);
    if (found) openArticle(found);
  };

  const closeArticle = () => {
    setActiveArticle(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('article');
      window.history.pushState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get('article');
      setActiveArticle(id ? ARTICLES.find((a) => a.id === id) || null : null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const copyArticleLink = async (article) => {
    try {
      await navigator.clipboard.writeText(getArticleUrl(article));
      setCopiedId(article.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const availableDates = useMemo(() => {
    const counts = new Map();
    for (const art of ARTICLES) {
      if (!art.date) continue;
      counts.set(art.date, (counts.get(art.date) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, count]) => ({ date, count, label: formatShortDate(date) }));
  }, []);

  const availableTopics = useMemo(() => {
    const counts = new Map();
    for (const art of ARTICLES) {
      if (!art.topic) continue;
      counts.set(art.topic, (counts.get(art.topic) || 0) + 1);
    }
    return GLOBAL_TOPICS.map((t) => ({
      id: t.id,
      label: t.label,
      shortLabel: t.shortLabel,
      count: counts.get(t.id) || 0,
    })).filter((t) => t.count > 0);
  }, []);

  const visibleArticles = useMemo(() => {
    let list = showSaved ? ARTICLES.filter((a) => savedSet.has(a.id)) : ARTICLES;

    if (!showSaved && topic !== 'all') {
      list = list.filter((a) => a.topic === topic);
    }

    if (dateFilter !== 'all') {
      list = list.filter((a) => a.date === dateFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((a) => {
        const topicLabel = (TOPIC_LABELS[a.topic] || '').toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tag.toLowerCase().includes(q) ||
          topicLabel.includes(q)
        );
      });
    }

    return list;
  }, [showSaved, savedSet, topic, dateFilter, searchQuery]);

  const todayDate = useMemo(() => getFormattedDate(), []);
  const showHero =
    !showSaved &&
    topic === 'all' &&
    dateFilter === 'all' &&
    !searchQuery.trim() &&
    visibleArticles.length >= 2;

  const leadArticle = showHero ? visibleArticles[0] : null;
  const sidePicks = showHero ? visibleArticles.slice(1, 5) : [];
  const gridArticles = showHero ? visibleArticles.slice(5) : visibleArticles;

  const sectionTitle = showSaved
    ? 'Saved Articles'
    : dateFilter !== 'all'
      ? `Edition · ${formatShortDate(dateFilter)}`
      : topic === 'all'
        ? 'Latest Explainers'
        : TOPIC_LABELS[topic] || topic;

  return (
    <>
      <header className="site-header">
        <div className="mag-dateline">
          <div className="container mag-dateline-inner">
            <span className="mag-dateline-center">{todayDate}</span>
          </div>
        </div>

        <div className="container">
          <div className="mag-masthead">
            <a
              href="/"
              className="mag-brand-link"
              onClick={(e) => {
                e.preventDefault();
                setShowSaved(false);
                setTopic('all');
                setDateFilter('all');
                setSearchQuery('');
                closeArticle();
              }}
            >
              <svg
                className="brand-logo mag-logo"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <rect width="64" height="64" fill="#0F172A" />
                <text
                  x="32"
                  y="39"
                  textAnchor="middle"
                  fill="#FAF9F6"
                  fontFamily="'Playfair Display', 'Libre Baskerville', Georgia, serif"
                  fontSize="30"
                  fontWeight="700"
                  letterSpacing="1"
                >
                  SF
                </text>
                <rect x="18" y="46" width="28" height="3" fill="#991B1B" />
              </svg>
              <span className="mag-masthead-title">{SITE_CONFIG.wordmark}</span>
            </a>
            <p className="mag-masthead-tagline">{SITE_CONFIG.tagline}</p>
          </div>

          <div className="mag-utility-bar">
            <div className="utility-left">
              <div className="search-box">
                <Search size={15} className="search-icon" />
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search articles"
                />
              </div>

              <div className={`date-filter-box ${dateFilter !== 'all' ? 'active' : ''}`}>
                <Calendar size={14} className="date-filter-icon" />
                <select
                  className="date-filter-select"
                  value={dateFilter}
                  onChange={(e) => {
                    setShowSaved(false);
                    setDateFilter(e.target.value);
                  }}
                  aria-label="Filter by date"
                >
                  <option value="all">All dates</option>
                  {availableDates.map((d) => (
                    <option key={d.date} value={d.date}>
                      {d.label}
                    </option>
                  ))}
                </select>
                {dateFilter !== 'all' && (
                  <button
                    type="button"
                    className="date-filter-clear"
                    onClick={() => setDateFilter('all')}
                    aria-label="Clear date filter"
                    title="Clear date filter"
                  >
                    <X size={11} />
                  </button>
                )}
              </div>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className={`header-ai-btn ${aiOpen ? 'active' : ''}`}
                onClick={() => setAiOpen((prev) => !prev)}
                aria-label="Open The Strategic Folio AI"
              >
                <Sparkles size={13} />
                <span>Ask AI</span>
              </button>

              {installPrompt && (
                <button
                  type="button"
                  className="icon-btn active"
                  onClick={async () => {
                    installPrompt.prompt();
                    await installPrompt.userChoice;
                    setInstallPrompt(null);
                  }}
                >
                  <span>Install</span>
                </button>
              )}

              <button
                type="button"
                className={`icon-btn ${showSaved ? 'active' : ''}`}
                onClick={() => setShowSaved((prev) => !prev)}
                aria-label="Saved articles"
              >
                <Bookmark size={15} fill={showSaved ? 'currentColor' : 'none'} />
                <span>
                  <span className="saved-label">Saved </span>({savedIds.length})
                </span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label="Toggle theme"
                title="Toggle theme"
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            </div>
          </div>

          <nav className="topic-bar" aria-label="Editorial categories">
            <button
              type="button"
              className={`topic-pill ${!showSaved && topic === 'all' ? 'active' : ''}`}
              onClick={() => {
                setShowSaved(false);
                setTopic('all');
              }}
            >
              <span>All</span>
            </button>
            {availableTopics.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`topic-pill ${!showSaved && topic === t.id ? 'active' : ''}`}
                title={t.label}
                onClick={() => {
                  setShowSaved(false);
                  setTopic(t.id);
                }}
              >
                <span>{t.shortLabel}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {/* Hero Feature Article + Editor's Picks */}
        {showHero && leadArticle && (
          <section className="hero-section" aria-label="Featured article">
            <article className="hero-lead">
              <div>
                {leadArticle.image && (
                  <button
                    type="button"
                    className="media-btn"
                    onClick={() => openArticle(leadArticle)}
                    aria-label={leadArticle.title}
                  >
                    <img
                      src={leadArticle.image}
                      alt={leadArticle.title}
                      className="hero-img"
                      width="1024"
                      height="576"
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                    />
                  </button>
                )}
                <div className="hero-kicker">
                  <span>{TOPIC_LABELS[leadArticle.topic] || leadArticle.tag}</span>
                  <span className="hero-kicker-muted">· {leadArticle.readTime}</span>
                </div>

                <h1 className="hero-headline">
                  <button
                    type="button"
                    className="original-title-btn"
                    onClick={() => openArticle(leadArticle)}
                  >
                    {leadArticle.title}
                  </button>
                </h1>

                <p className="hero-summary">{leadArticle.summary}</p>
              </div>

              <div className="card-footer">
                <button
                  type="button"
                  className="read-link original-read-btn"
                  onClick={() => openArticle(leadArticle)}
                >
                  Read full explainer →
                </button>

                <div className="card-actions">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => copyArticleLink(leadArticle)}
                    title={copiedId === leadArticle.id ? 'Link copied' : 'Copy link'}
                  >
                    <Link2 size={14} />
                  </button>
                  <a
                    href={buildWhatsAppUrl(leadArticle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-btn wa"
                    title="Share article"
                  >
                    <Share2 size={14} />
                  </a>
                  <button
                    type="button"
                    className={`action-btn ${savedSet.has(leadArticle.id) ? 'saved' : ''}`}
                    onClick={() => toggleSave(leadArticle.id)}
                    title={savedSet.has(leadArticle.id) ? 'Remove bookmark' : 'Save article'}
                  >
                    <Bookmark
                      size={14}
                      fill={savedSet.has(leadArticle.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </div>
            </article>

            {sidePicks.length > 0 && (
              <aside className="hero-side" aria-label="Editor's picks">
                <div className="hero-side-label">Editor&apos;s Picks</div>
                {sidePicks.map((item, idx) => (
                  <article key={item.id} className="hero-side-item mag-side-row">
                    <div className="mag-side-text">
                      <div className="hero-side-meta">
                        <span className="mag-side-num">0{idx + 1}</span>
                        <span>{TOPIC_LABELS[item.topic] || item.tag}</span>
                        <span>·</span>
                        <span>{item.readTime}</span>
                      </div>
                      <h2 className="hero-side-title">
                        <button
                          type="button"
                          className="original-title-btn"
                          onClick={() => openArticle(item)}
                        >
                          {item.title}
                        </button>
                      </h2>
                    </div>
                    {item.image && (
                      <button
                        type="button"
                        className="mag-side-thumb-btn"
                        onClick={() => openArticle(item)}
                        aria-label={item.title}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="mag-side-thumb"
                          width="1024"
                          height="576"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    )}
                  </article>
                ))}
              </aside>
            )}
          </section>
        )}

        {showHero && (
          <>
            <FiveNumbersStrip onOpenArticleId={openArticleById} />
            <section className="journal-pdf-banner" aria-label="January 2027 Journal Edition PDF">
              <div className="journal-pdf-copy">
                <span className="journal-pdf-kicker">Monthly Journal · January 2027</span>
                <h2 className="journal-pdf-title">The January 2027 Edition</h2>
                <p className="journal-pdf-desc">
                  Seventeen global journals, The Almanac, early 2027 policy dates, central bank rates, and 34 official primary sources in a 26-page print-ready PDF.
                </p>
              </div>
              <a
                href="/magazines/the-strategic-folio-january-2027.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="journal-pdf-btn"
              >
                Read PDF Edition →
              </a>
            </section>
          </>
        )}

        {/* Section Header */}
        {(gridArticles.length > 0 || !showHero) && (
          <div className="meta-bar">
            <div className="meta-left">
              <h2 className="meta-title">
                {showHero ? `More from ${SITE_CONFIG.name}` : sectionTitle}
              </h2>
            </div>
            {(searchQuery || topic !== 'all' || dateFilter !== 'all') && !showSaved && (
              <button
                type="button"
                className="clear-filter-btn"
                onClick={() => {
                  setSearchQuery('');
                  setTopic('all');
                  setDateFilter('all');
                }}
              >
                Reset filters ×
              </button>
            )}
          </div>
        )}

        {/* Articles Grid */}
        {visibleArticles.length === 0 ? (
          <div className="empty-state">
            <h3>{showSaved ? 'No saved articles yet' : 'No matching articles found'}</h3>
            <p>
              {showSaved
                ? 'Click the bookmark icon on any article to save it for later reading.'
                : 'Try clearing your search or selecting a different category.'}
            </p>
          </div>
        ) : (
          <section className="news-grid" aria-label="Published articles">
            {gridArticles.slice(0, visibleCount).map((article) => {
              const isSaved = savedSet.has(article.id);
              return (
                <article key={article.id} className="news-card">
                  <div>
                    {article.image && (
                      <button
                        type="button"
                        className="media-btn"
                        onClick={() => openArticle(article)}
                        aria-label={article.title}
                      >
                        <img
                          src={article.image}
                          alt={article.title}
                          className="article-card-img"
                          width="1024"
                          height="576"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    )}
                    <div className="card-top">
                      <div className="card-badges">
                        <span className="source-badge">
                          {TOPIC_LABELS[article.topic] || article.tag}
                        </span>
                      </div>
                      <span className="time-label">{article.readTime}</span>
                    </div>

                    <h3 className="card-headline">
                      <button
                        type="button"
                        className="original-title-btn"
                        onClick={() => openArticle(article)}
                      >
                        {article.title}
                      </button>
                    </h3>

                    <p className="card-summary">{article.summary}</p>
                  </div>

                  <div className="card-footer">
                    <button
                      type="button"
                      className="read-link original-read-btn"
                      onClick={() => openArticle(article)}
                    >
                      Read article →
                    </button>

                    <div className="card-actions">
                      <span className="time-label" style={{ marginRight: 6 }}>
                        {article.date}
                      </span>
                      <button
                        type="button"
                        className="action-btn"
                        onClick={() => copyArticleLink(article)}
                        title={copiedId === article.id ? 'Link copied' : 'Copy link'}
                      >
                        <Link2 size={14} />
                      </button>
                      <a
                        href={buildWhatsAppUrl(article)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn wa"
                        title="Share article"
                      >
                        <Share2 size={14} />
                      </a>
                      <button
                        type="button"
                        className={`action-btn ${isSaved ? 'saved' : ''}`}
                        onClick={() => toggleSave(article.id)}
                        title={isSaved ? 'Remove bookmark' : 'Save article'}
                      >
                        <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {visibleArticles.length > 0 && gridArticles.length > visibleCount && (
          <div className="load-more-wrap">
            <button
              type="button"
              className="load-more-btn"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            >
              Load more
            </button>
          </div>
        )}

        <ReferenceDesk onOpenArticleId={openArticleById} />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-brand-lockup">
                <svg
                  className="footer-logo"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect width="64" height="64" fill="#0F172A" />
                  <text
                    x="32"
                    y="39"
                    textAnchor="middle"
                    fill="#FAF9F6"
                    fontFamily="'Playfair Display', 'Libre Baskerville', Georgia, serif"
                    fontSize="30"
                    fontWeight="700"
                    letterSpacing="1"
                  >
                    SF
                  </text>
                  <rect x="18" y="46" width="28" height="3" fill="#991B1B" />
                </svg>
                <span className="footer-wordmark">{SITE_CONFIG.wordmark}</span>
              </div>
              <p className="footer-tagline">{SITE_CONFIG.tagline}</p>

              <div className="footer-emails">
                <div className="footer-email-row">
                  <span className="footer-email-label">Editorial</span>
                  <a className="footer-email" href={`mailto:${SITE_CONFIG.contactEmail}`}>
                    {SITE_CONFIG.contactEmail}
                  </a>
                </div>
                <div className="footer-email-row">
                  <span className="footer-email-label">Business</span>
                  <a
                    className="footer-email"
                    href={`mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(
                      `Business Inquiry — ${SITE_CONFIG.name}`
                    )}`}
                  >
                    {SITE_CONFIG.businessEmail}
                  </a>
                </div>
              </div>

              <div className="footer-channels" aria-label="Official channels">
                <a
                  className="footer-channel-pill"
                  href={SITE_CONFIG.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>X</span>
                  <span className="footer-channel-handle">{SITE_CONFIG.xHandle}</span>
                </a>
                <a
                  className="footer-channel-pill"
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>LinkedIn</span>
                </a>
                <a
                  className="footer-channel-pill"
                  href="/rss.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>RSS Feed</span>
                </a>
                <a
                  className="footer-channel-pill"
                  href="/magazines/the-strategic-folio-january-2027.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>January 2027 PDF</span>
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Desks</h4>
              <ul className="footer-list">
                {GLOBAL_TOPICS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="footer-nav-btn"
                      onClick={() => {
                        setShowSaved(false);
                        setDateFilter('all');
                        setSearchQuery('');
                        setTopic(item.id);
                        closeArticle();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-heading">Publication</h4>
              <ul className="footer-list">
                {LEGAL_TABS.map((tab) => (
                  <li key={tab.id}>
                    <button
                      type="button"
                      className="footer-nav-btn"
                      onClick={() => setActiveLegalPage(tab.id)}
                    >
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026–2027 {SITE_CONFIG.name}. All rights reserved.</span>
            <span className="footer-domain">{SITE_CONFIG.domain}</span>
          </div>
        </div>
      </footer>

      <LegalModal
        activePage={activeLegalPage}
        onSelectPage={setActiveLegalPage}
        onClose={() => setActiveLegalPage(null)}
      />

      <ArticleReaderModal
        article={activeArticle}
        allArticles={ARTICLES}
        onSelectArticle={openArticle}
        onClose={closeArticle}
      />

      <NewsChatbot
        articles={ARTICLES}
        activeArticle={activeArticle}
        isOpen={aiOpen}
        onToggle={setAiOpen}
        onOpenArticle={openArticle}
      />
    </>
  );
}
