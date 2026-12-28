import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Link2, Share2, X } from 'lucide-react';
import { SITE_CONFIG, TOPIC_LABELS } from '../data/siteConfig.js';

function getArticleUrl(article) {
  return `https://${SITE_CONFIG.domain}/?article=${encodeURIComponent(article.id)}`;
}

function buildShareSummaryText(article) {
  const url = getArticleUrl(article);
  const title = article.title;
  const summary = article.summary || '';
  return summary
    ? `${title}\n\n${summary}\n\nRead on ${SITE_CONFIG.name}: ${url}`
    : `${title}\n\nRead on ${SITE_CONFIG.name}: ${url}`;
}

function buildShareUrl(article) {
  const text = buildShareSummaryText(article);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function buildTelegramShareUrl(article) {
  const url = getArticleUrl(article);
  const text = article.summary ? `${article.title}\n\n${article.summary}` : article.title;
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

function buildXShareUrl(article) {
  const url = getArticleUrl(article);
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(url)}`;
}

const FONT_SIZES = ['sm', 'md', 'lg'];
const STORAGE_FONT_SIZE = 'tid_reader_font_size';

export default function ArticleReaderModal({
  article,
  allArticles = [],
  onSelectArticle,
  onClose,
}) {
  const panelRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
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

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    if (panelRef.current) {
      panelRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [article]);

  const relatedArticles = useMemo(() => {
    if (!article || !Array.isArray(allArticles) || allArticles.length === 0) return [];
    const sameTopic = allArticles.filter(
      (a) => a.id !== article.id && a.topic === article.topic
    );
    const others = allArticles.filter(
      (a) => a.id !== article.id && a.topic !== article.topic
    );
    return [...sameTopic, ...others].slice(0, 3);
  }, [article, allArticles]);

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
      const text = buildShareSummaryText(article);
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
      aria-label={article.title}
    >
      <article
        ref={panelRef}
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
                href={buildShareUrl(article)}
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

        <header className="reader-header">
          <div className="reader-kicker">
            <span>{TOPIC_LABELS[article.topic] || article.tag}</span>
            <span>·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="reader-title">{article.title}</h1>
          <p className="reader-summary">{article.summary}</p>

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
              alt={article.title}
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

        <div className="reader-body">
          {(() => {
            let firstParaDone = false;
            return (article.body || []).map((para, idx) => {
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
              const isFirst = !firstParaDone;
              if (!firstParaDone) firstParaDone = true;
              return (
                <p key={idx} className={isFirst ? 'reader-dropcap' : undefined}>
                  {para}
                </p>
              );
            });
          })()}

          {Array.isArray(article.highlights) && article.highlights.length > 0 && (
            <div className="reader-highlights">
              <h3>Key Takeaways</h3>
              <ul>
                {article.highlights.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <section className="reader-share-strip" aria-label="Share this explainer">
          <div>
            <span className="reader-share-label">Found this useful? Share it</span>
            <span className="reader-share-sub">
              Send the summary and link to colleagues or study groups
            </span>
          </div>
          <div className="reader-share-buttons">
            <a
              href={buildShareUrl(article)}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-share-btn wa"
            >
              <Share2 size={13} />
              <span>WhatsApp</span>
            </a>
            <a
              href={buildTelegramShareUrl(article)}
              target="_blank"
              rel="noopener noreferrer"
              className="reader-share-btn tg"
            >
              <Share2 size={13} />
              <span>Telegram</span>
            </a>
            <a
              href={buildXShareUrl(article)}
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
              <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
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

        {relatedArticles.length > 0 && onSelectArticle && (
          <section className="reader-related" aria-label="Read next">
            <h4 className="reader-related-heading">Read Next</h4>
            <div className="reader-related-grid">
              {relatedArticles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="reader-related-card"
                  onClick={() => onSelectArticle(item)}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="reader-related-img"
                      width="1024"
                      height="576"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <span className="reader-related-kicker">
                    {TOPIC_LABELS[item.topic] || item.tag}
                  </span>
                  <span className="reader-related-title">{item.title}</span>
                  <span className="reader-related-meta">{item.readTime}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
