import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Languages, Link2, Share2, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

const TRANSLATION_CACHE_PREFIX = 'dainik_aayam_tr_';

function getArticleUrl(article) {
  return `https://${SITE_CONFIG.domain}/?article=${encodeURIComponent(article.id)}`;
}

function buildShareSummaryText(article, titleOverride, summaryOverride) {
  const url = getArticleUrl(article);
  const title = titleOverride || article.title;
  const summary = summaryOverride || article.summary || '';
  return summary
    ? `${title}\n\n${summary}\n\nRead on ${SITE_CONFIG.name}: ${url}`
    : `${title}\n\nRead on ${SITE_CONFIG.name}: ${url}`;
}

function buildShareUrl(article, titleOverride, summaryOverride) {
  const text = buildShareSummaryText(article, titleOverride, summaryOverride);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function buildTelegramShareUrl(article, titleOverride, summaryOverride) {
  const url = getArticleUrl(article);
  const title = titleOverride || article.title;
  const summary = summaryOverride || article.summary || '';
  const text = summary ? `${title}\n\n${summary}` : title;
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

function buildXShareUrl(article, titleOverride) {
  const url = getArticleUrl(article);
  const title = titleOverride || article.title;
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
}

function readCachedTranslation(articleId, targetLang) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${TRANSLATION_CACHE_PREFIX}${articleId}_${targetLang}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedTranslation(articleId, targetLang, data) {
  try {
    localStorage.setItem(
      `${TRANSLATION_CACHE_PREFIX}${articleId}_${targetLang}`,
      JSON.stringify(data)
    );
  } catch {
    // ignore storage quota errors
  }
}

const FONT_SIZES = ['sm', 'md', 'lg'];
const STORAGE_FONT_SIZE = 'tid_reader_font_size';

export default function ArticleReaderModal({ article, preferredLang = 'en', onClose }) {
  const [copied, setCopied] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [viewLang, setViewLang] = useState(preferredLang || article?.language || 'en');
  const [translated, setTranslated] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [trError, setTrError] = useState('');
  const [readProgress, setReadProgress] = useState(0);
  const [fontSize, setFontSize] = useState(() => {
    if (typeof window === 'undefined') return 'md';
    const saved = localStorage.getItem(STORAGE_FONT_SIZE);
    return FONT_SIZES.includes(saved) ? saved : 'md';
  });

  useEffect(() => {
    if (!article) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  const stepFontSize = (delta) => {
    setFontSize((prev) => {
      const idx = Math.max(0, Math.min(FONT_SIZES.length - 1, FONT_SIZES.indexOf(prev) + delta));
      const next = FONT_SIZES[idx];
      try {
        localStorage.setItem(STORAGE_FONT_SIZE, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const originalLang = article?.language || 'en';

  const switchLanguage = async (targetLang, targetArticle = article) => {
    if (!targetArticle) return;
    const orig = targetArticle.language || 'en';
    setTrError('');

    if (targetLang === orig) {
      setViewLang(orig);
      setTranslated(null);
      setTranslating(false);
      return;
    }

    setViewLang(targetLang);

    // 1. Built-in manual translation (instant, zero AI cost)
    if (targetArticle.translations && targetArticle.translations[targetLang]) {
      setTranslated(targetArticle.translations[targetLang]);
      setTranslating(false);
      return;
    }

    // 2. Cached browser translation (instant, zero AI cost)
    const cached = readCachedTranslation(targetArticle.id, targetLang);
    if (cached && cached.title && Array.isArray(cached.body)) {
      setTranslated(cached);
      setTranslating(false);
      return;
    }

    // 3. On-demand free Cloudflare Workers AI translation
    setTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: targetArticle.title,
          summary: targetArticle.summary,
          body: targetArticle.body,
          highlights: targetArticle.highlights || [],
          targetLang,
        }),
      });
      if (!res.ok) throw new Error('Translation unavailable');
      const data = await res.json();
      if (data.error || !data.title || !Array.isArray(data.body)) {
        setTrError(data.error || 'Could not translate this article right now.');
        setViewLang(orig);
        setTranslated(null);
        return;
      }
      const normalized = {
        title: data.title,
        summary: data.summary || targetArticle.summary,
        body: data.body,
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
      };
      setTranslated(normalized);
      writeCachedTranslation(targetArticle.id, targetLang, normalized);
    } catch {
      setTrError('Translation runs on Cloudflare Workers AI once deployed to strategicfolio.com.');
      setViewLang(orig);
      setTranslated(null);
    } finally {
      setTranslating(false);
    }
  };

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    setTrError('');
    const initialLang = preferredLang || article.language || 'en';
    if (initialLang !== (article.language || 'en')) {
      switchLanguage(initialLang, article);
    } else {
      setViewLang(article.language || 'en');
      setTranslated(null);
      setTranslating(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article, preferredLang]);

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / maxScroll) * 100)));
  };

  if (!article) return null;

  const displayContent = viewLang !== originalLang && translated ? translated : article;
  const isAiTranslated =
    viewLang !== originalLang &&
    !(article.translations && article.translations[viewLang]) &&
    Boolean(translated);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getArticleUrl(article));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const copySummary = async () => {
    try {
      const text = buildShareSummaryText(article, displayContent.title, displayContent.summary);
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={displayContent.title}
    >
      <article
        className={`modal-panel reader-modal-panel reader-font-${fontSize}`}
        onClick={(e) => e.stopPropagation()}
        onScroll={handleScroll}
      >
        <div className="reader-progress-track" aria-hidden="true">
          <div className="reader-progress-fill" style={{ width: `${readProgress}%` }} />
        </div>
        <div className="reader-topbar">
          <button type="button" className="reader-back-btn" onClick={onClose}>
            <ArrowLeft size={15} /> Back to Journal
          </button>

          <div className="reader-topbar-right">
            <div className="reader-font-switch" role="group" aria-label="Text size">
              <button
                type="button"
                className="reader-font-btn"
                onClick={() => stepFontSize(-1)}
                disabled={fontSize === 'sm'}
                title="Decrease text size"
                aria-label="Decrease text size"
              >
                A-
              </button>
              <button
                type="button"
                className="reader-font-btn"
                onClick={() => stepFontSize(1)}
                disabled={fontSize === 'lg'}
                title="Increase text size"
                aria-label="Increase text size"
              >
                A+
              </button>
            </div>

            <div className="edition-switch reader-lang-switch" role="group" aria-label="Read article in">
              <Languages size={13} className="reader-lang-icon" />
              <button
                type="button"
                className={`edition-btn ${viewLang === 'en' ? 'active' : ''}`}
                onClick={() => switchLanguage('en')}
                disabled={translating}
              >
                EN
              </button>
              <button
                type="button"
                className={`edition-btn ${viewLang === 'hi' ? 'active' : ''}`}
                onClick={() => switchLanguage('hi')}
                disabled={translating}
              >
                HI
              </button>
            </div>

            <div className="card-actions">
              <button
                type="button"
                className="action-btn"
                onClick={copyLink}
                title={copied ? 'Link copied' : 'Copy shareable link'}
                aria-label="Copy link"
              >
                {copied ? <Check size={15} /> : <Link2 size={15} />}
              </button>
              <a
                href={buildShareUrl(article, displayContent.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn wa"
                title="Share article"
                aria-label="Share article"
              >
                <Share2 size={15} />
              </a>
              <button
                type="button"
                className="action-btn"
                onClick={onClose}
                aria-label="Close reader"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {trError && <div className="notice-banner" style={{ marginBottom: 16 }}>{trError}</div>}

        {isAiTranslated && (
          <div className="reader-tr-note">
            Translated into {viewLang === 'hi' ? 'Hindi' : 'English'} with The Strategic Folio AI.{' '}
            <button
              type="button"
              className="reader-orig-btn"
              onClick={() => switchLanguage(originalLang)}
            >
              View original ({originalLang.toUpperCase()})
            </button>
          </div>
        )}

        {translating ? (
          <div className="reader-translating">
            Translating article into {viewLang === 'hi' ? 'Hindi' : 'English'}...
          </div>
        ) : (
          <>
            <header className="reader-header">
              <div className="reader-kicker">
                <span>{article.tag}</span>
                <span>·</span>
                <span>{viewLang === 'hi' ? 'Hindi' : 'English'}</span>
                <span>·</span>
                <span>{article.readTime}</span>
              </div>

              <h1 className="reader-title hindi-text">{displayContent.title}</h1>
              <p className="reader-summary hindi-text">{displayContent.summary}</p>

              <div className="reader-byline">
                <span>By {article.author}</span>
                <span>·</span>
                <span>{article.date}</span>
              </div>
            </header>

            {article.image && (
              <figure className="reader-media">
                <img
                  src={article.image}
                  alt={displayContent.title}
                  className="reader-image"
                  loading="lazy"
                />
                {article.imageCredit && (
                  <figcaption className="reader-image-credit">
                    {article.imageCredit}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="reader-body hindi-text">
              {(() => {
                let firstParaDone = false;
                return (displayContent.body || []).map((para, idx) => {
                  const trimmed = String(para || '').trim();
                  if (trimmed.startsWith('## ')) {
                    return (
                      <h2 key={idx} className="reader-subheading">
                        {trimmed.slice(3)}
                      </h2>
                    );
                  }
                  if (trimmed.startsWith('• ')) {
                    return (
                      <p key={idx} className="reader-bullet">
                        {trimmed}
                      </p>
                    );
                  }
                  const isFirst = !firstParaDone && viewLang === 'en';
                  if (!firstParaDone) firstParaDone = true;
                  return (
                    <p key={idx} className={isFirst ? 'reader-dropcap' : undefined}>
                      {para}
                    </p>
                  );
                });
              })()}

              {Array.isArray(displayContent.highlights) && displayContent.highlights.length > 0 && (
                <div className="reader-highlights">
                  <h3>{viewLang === 'hi' ? 'मुख्य बिंदु' : 'Key Takeaways'}</h3>
                  <ul>
                    {displayContent.highlights.map((point, idx) => (
                      <li key={idx}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}

        <section
          className="reader-share-strip"
          aria-label={viewLang === 'hi' ? 'यह लेख साझा करें' : 'Share this explainer'}
        >
          <div>
            <span className="reader-share-label">
              {viewLang === 'hi' ? 'यह लेख उपयोगी लगा? साझा करें' : 'Found this useful? Share it'}
            </span>
            <span className="reader-share-sub">
              {viewLang === 'hi'
                ? 'दोस्तों या अध्ययन समूहों के साथ संक्षिप्त सार भेजें'
                : 'Send the summary and link to friends or study groups'}
            </span>
          </div>
          <div className="reader-share-buttons">
            <a
              href={buildShareUrl(article, displayContent.title, displayContent.summary)}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-share-btn wa"
            >
              <Share2 size={13} />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildTelegramShareUrl(article, displayContent.title, displayContent.summary)}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-share-btn tg"
            >
              <Share2 size={13} />
              <span>Telegram</span>
            </a>
            <a
              href={buildXShareUrl(article, displayContent.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-share-btn x"
            >
              <span>𝕏 Post</span>
            </a>
            <button
              type="button"
              className={`reader-share-btn ${copiedSummary ? 'copied' : ''}`}
              onClick={copySummary}
            >
              {copiedSummary ? <Check size={13} /> : <Link2 size={13} />}
              <span>
                {copiedSummary
                  ? viewLang === 'hi'
                    ? 'कॉपी हुआ'
                    : 'Copied'
                  : viewLang === 'hi'
                    ? 'सार कॉपी करें'
                    : 'Copy Summary'}
              </span>
            </button>
          </div>
        </section>

        {Array.isArray(article.sources) && article.sources.length > 0 && (
          <footer className="reader-sources">
            <h4>Sources &amp; References</h4>
            <ul>
              {article.sources.map((src) => (
                <li key={src.url + src.label}>
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.label} <ExternalLink size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        )}
      </article>
    </div>
  );
}
