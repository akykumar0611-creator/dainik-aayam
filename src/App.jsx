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
import { LANGUAGES, SITE_CONFIG, TOPIC_LABELS } from './data/siteConfig.js';
import { ARTICLES } from './data/articles.js';
import LegalModal, { LEGAL_TABS } from './components/LegalModal.jsx';
import ArticleReaderModal from './components/ArticleReaderModal.jsx';
import NewsChatbot from './components/NewsChatbot.jsx';

const STORAGE_BOOKMARKS = 'dainik_aayam_saved_articles';
const STORAGE_THEME = 'dainik_aayam_theme';
const STORAGE_LANG = 'dainik_aayam_lang_filter';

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
    return new Intl.DateTimeFormat('en-IN', {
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

function getDisplayArticle(article, lang) {
  if (lang === 'hi' && article.translations?.hi) {
    return {
      title: article.translations.hi.title || article.title,
      summary: article.translations.hi.summary || article.summary,
    };
  }
  return {
    title: article.title,
    summary: article.summary,
  };
}

function formatShortDate(isoDate) {
  if (!isoDate) return '';
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(y, (m || 1) - 1, d || 1));
  } catch {
    return isoDate;
  }
}

export default function App() {
  const [topic, setTopic] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showSaved, setShowSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLegalPage, setActiveLegalPage] = useState(null);
  const [activeArticle, setActiveArticle] = useState(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('article');
    return id ? ARTICLES.find((a) => a.id === id) || null : null;
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);

  const [langFilter, setLangFilter] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem(STORAGE_LANG);
    return saved === 'hi' ? 'hi' : 'en';
  });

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
    localStorage.setItem(STORAGE_LANG, langFilter);
  }, [langFilter]);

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
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({
        id,
        count,
        labelEn: TOPIC_LABELS[id]?.en || id,
        labelHi: TOPIC_LABELS[id]?.hi || id,
      }));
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
        const hi = a.translations?.hi;
        return (
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tag.toLowerCase().includes(q) ||
          (hi?.title && hi.title.toLowerCase().includes(q)) ||
          (hi?.summary && hi.summary.toLowerCase().includes(q))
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
  const sidePicks = showHero ? visibleArticles.slice(1, 4) : [];
  const gridArticles = showHero ? visibleArticles.slice(4) : visibleArticles;

  const sectionTitle = showSaved
    ? langFilter === 'hi'
      ? 'सहेजे गए लेख'
      : 'Saved Articles'
    : dateFilter !== 'all'
      ? langFilter === 'hi'
        ? `संस्करण · ${formatShortDate(dateFilter)}`
        : `Edition · ${formatShortDate(dateFilter)}`
      : topic === 'all'
        ? langFilter === 'hi'
          ? 'ताज़ा लेख'
          : 'Latest Articles'
        : visibleArticles[0]?.tag || topic;

  return (
    <>
      <header className="site-header">
        <div className="mag-dateline">
          <div className="container mag-dateline-inner">
            <span>{todayDate || 'Independent Edition'}</span>
            <span className="mag-dateline-center">
              {langFilter === 'hi' ? 'स्वतंत्र एवं द्वैभाषिक विश्लेषण' : 'Independent Bilingual Journal'}
            </span>
            <span>English &amp; Hindi · {SITE_CONFIG.domain}</span>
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
                <rect width="64" height="64" rx="10" fill="#0F172A" />
                <rect
                  x="4"
                  y="4"
                  width="56"
                  height="56"
                  rx="7"
                  stroke="#991B1B"
                  strokeWidth="1.5"
                  strokeOpacity="0.45"
                />
                <text
                  x="32"
                  y="42"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Georgia, 'Playfair Display', serif"
                  fontSize="30"
                  fontWeight="700"
                  letterSpacing="1.5"
                >
                  ID
                </text>
              </svg>
              <span className="mag-masthead-title">{SITE_CONFIG.wordmark}</span>
            </a>
            <p className={`mag-masthead-tagline ${langFilter === 'hi' ? 'hindi-text' : ''}`}>
              {langFilter === 'hi' ? SITE_CONFIG.taglineHi : SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="mag-utility-bar">
            <div className="utility-left">
              <div className="search-box">
                <Search size={15} className="search-icon" />
                <input
                  type="search"
                  className="search-input"
                  placeholder={langFilter === 'hi' ? 'लेख खोजें...' : 'Search articles...'}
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
                  aria-label={langFilter === 'hi' ? 'तिथि से फ़िल्टर करें' : 'Filter by date'}
                >
                  <option value="all">
                    {langFilter === 'hi' ? `सभी तिथियाँ (${ARTICLES.length})` : `All dates (${ARTICLES.length})`}
                  </option>
                  {availableDates.map((d) => (
                    <option key={d.date} value={d.date}>
                      {d.label} ({d.count})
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
                aria-label="Open The Indian Dossier AI"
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

              <div className="edition-switch" role="group" aria-label="Language filter">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    className={`edition-btn ${langFilter === lang.id ? 'active' : ''}`}
                    onClick={() => {
                      setShowSaved(false);
                      setLangFilter(lang.id);
                    }}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`icon-btn ${showSaved ? 'active' : ''}`}
                onClick={() => setShowSaved((prev) => !prev)}
                aria-label="Saved articles"
              >
                <Bookmark size={15} fill={showSaved ? 'currentColor' : 'none'} />
                <span>Saved ({savedIds.length})</span>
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

          <nav className="topic-bar" aria-label={langFilter === 'hi' ? 'विषय चुनें' : 'Browse topics'}>
            <button
              type="button"
              className={`topic-pill ${!showSaved && topic === 'all' ? 'active' : ''}`}
              onClick={() => {
                setShowSaved(false);
                setTopic('all');
              }}
            >
              <span>{langFilter === 'hi' ? TOPIC_LABELS.all.hi : TOPIC_LABELS.all.en}</span>
              <span className="topic-pill-count">{ARTICLES.length}</span>
            </button>
            {availableTopics.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`topic-pill ${!showSaved && topic === t.id ? 'active' : ''}`}
                onClick={() => {
                  setShowSaved(false);
                  setTopic(t.id);
                }}
              >
                <span>{langFilter === 'hi' ? t.labelHi : t.labelEn}</span>
                <span className="topic-pill-count">{t.count}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="container main-content">
        {/* Hero Feature Article + Featured Reads */}
        {showHero && leadArticle && (() => {
          const leadView = getDisplayArticle(leadArticle, langFilter);
          return (
          <section className="hero-section" aria-label="Featured article">
            <article className="hero-lead">
              <div>
                {leadArticle.image && (
                  <button
                    type="button"
                    className="media-btn"
                    onClick={() => openArticle(leadArticle)}
                    aria-label={leadView.title}
                  >
                    <img
                      src={leadArticle.image}
                      alt={leadView.title}
                      className="hero-img"
                      loading="eager"
                    />
                  </button>
                )}
                <div className="hero-kicker">
                  <span>{leadArticle.tag}</span>
                  <span className="hero-kicker-muted">
                    · {langFilter === 'hi' ? 'हिंदी' : 'English'} ·{' '}
                    {leadArticle.readTime}
                  </span>
                </div>

                <h1 className="hero-headline hindi-text">
                  <button
                    type="button"
                    className="original-title-btn"
                    onClick={() => openArticle(leadArticle)}
                  >
                    {leadView.title}
                  </button>
                </h1>

                <p className="hero-summary hindi-text">{leadView.summary}</p>
              </div>

              <div className="card-footer">
                <button
                  type="button"
                  className="read-link original-read-btn"
                  onClick={() => openArticle(leadArticle)}
                >
                  {langFilter === 'hi' ? 'पूरा लेख पढ़ें →' : 'Read full article →'}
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
                <div className="hero-side-label">
                  {langFilter === 'hi' ? 'प्रमुख लेख' : "Editor's Picks"}
                </div>
                {sidePicks.map((item, idx) => {
                  const itemView = getDisplayArticle(item, langFilter);
                  return (
                  <article key={item.id} className="hero-side-item mag-side-row">
                    <div className="mag-side-text">
                      <div className="hero-side-meta">
                        <span className="mag-side-num">0{idx + 1}</span>
                        <span>{item.tag}</span>
                        <span>·</span>
                        <span>{item.readTime}</span>
                      </div>
                      <h2 className="hero-side-title hindi-text">
                        <button
                          type="button"
                          className="original-title-btn"
                          onClick={() => openArticle(item)}
                        >
                          {itemView.title}
                        </button>
                      </h2>
                    </div>
                    {item.image && (
                      <button
                        type="button"
                        className="mag-side-thumb-btn"
                        onClick={() => openArticle(item)}
                        aria-label={itemView.title}
                      >
                        <img
                          src={item.image}
                          alt={itemView.title}
                          className="mag-side-thumb"
                          loading="eager"
                        />
                      </button>
                    )}
                  </article>
                  );
                })}
              </aside>
            )}
          </section>
          );
        })()}

        {/* Section Header */}
        {(gridArticles.length > 0 || !showHero) && (
          <div className="meta-bar">
            <div className="meta-left">
              <h2 className="meta-title">
                {showHero
                  ? langFilter === 'hi'
                    ? 'अन्य लेख'
                    : `More from ${SITE_CONFIG.name}`
                  : sectionTitle}
              </h2>
              <span className="meta-status">
                {(showHero ? gridArticles : visibleArticles).length}{' '}
                {(showHero ? gridArticles : visibleArticles).length === 1
                  ? 'article'
                  : 'articles'}
              </span>
            </div>
            {(searchQuery || topic !== 'all') && !showSaved && (
              <button
                type="button"
                className="clear-filter-btn"
                onClick={() => {
                  setSearchQuery('');
                  setTopic('all');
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
                : 'Try clearing your search or switching back to English.'}
            </p>
          </div>
        ) : (
          <section className="news-grid" aria-label="Published articles">
            {gridArticles.map((article) => {
              const isSaved = savedSet.has(article.id);
              const artView = getDisplayArticle(article, langFilter);
              return (
                <article key={article.id} className="news-card">
                  <div>
                    {article.image && (
                      <button
                        type="button"
                        className="media-btn"
                        onClick={() => openArticle(article)}
                        aria-label={artView.title}
                      >
                        <img
                          src={article.image}
                          alt={artView.title}
                          className="article-card-img"
                          loading="lazy"
                        />
                      </button>
                    )}
                    <div className="card-top">
                      <div className="card-badges">
                        <span className="source-badge">{article.tag}</span>
                        <span className="coverage-badge">
                          · {langFilter === 'hi' ? 'हिंदी' : 'EN / HI'}
                        </span>
                      </div>
                      <span className="time-label">{article.readTime}</span>
                    </div>

                    <h3 className="card-headline hindi-text">
                      <button
                        type="button"
                        className="original-title-btn"
                        onClick={() => openArticle(article)}
                      >
                        {artView.title}
                      </button>
                    </h3>

                    <p className="card-summary hindi-text">{artView.summary}</p>
                  </div>

                  <div className="card-footer">
                    <button
                      type="button"
                      className="read-link original-read-btn"
                      onClick={() => openArticle(article)}
                    >
                      {langFilter === 'hi' ? 'लेख पढ़ें →' : 'Read article →'}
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
      </main>

      <section className="mag-manifesto" aria-label="Editorial promise">
        <div className="container mag-manifesto-inner">
          <p className="mag-manifesto-quote">
            &ldquo;Fewer stories, deeper clarity.&rdquo;
          </p>
          <p className="mag-manifesto-sub">
            Every article on {SITE_CONFIG.name} is independent, cites primary public
            references, and can be read in both English and Hindi.
          </p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-links">
            <strong>
              © 2026 {SITE_CONFIG.name} · Published at {SITE_CONFIG.domain}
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
            {SITE_CONFIG.name} ({SITE_CONFIG.domain}) is an independent Hindi &amp;
            English digital journal publishing original explainers, guides, and analysis
            with cited public references. Contact{' '}
            <a href={`mailto:${SITE_CONFIG.contactEmail}`}>{SITE_CONFIG.contactEmail}</a>{' '}
            for feedback or corrections.
          </p>
        </div>
      </footer>

      <LegalModal
        activePage={activeLegalPage}
        onSelectPage={setActiveLegalPage}
        onClose={() => setActiveLegalPage(null)}
      />

      <ArticleReaderModal
        article={activeArticle}
        preferredLang={langFilter}
        onClose={closeArticle}
      />

      <NewsChatbot
        articles={ARTICLES}
        activeArticle={activeArticle}
        preferredLang={langFilter}
        isOpen={aiOpen}
        onToggle={setAiOpen}
        onOpenArticle={openArticle}
      />
    </>
  );
}
