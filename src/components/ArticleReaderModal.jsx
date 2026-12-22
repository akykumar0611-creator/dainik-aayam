import React, { useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Link2, Share2, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

function getArticleUrl(article) {
  return `https://${SITE_CONFIG.domain}/?article=${encodeURIComponent(article.id)}`;
}

function buildShareUrl(article) {
  const url = getArticleUrl(article);
  const text = `${article.title}\n\nRead on ${SITE_CONFIG.name}: ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export default function ArticleReaderModal({ article, onClose }) {
  const [copied, setCopied] = useState(false);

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

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <article
        className="modal-panel reader-modal-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="reader-topbar">
          <button
            type="button"
            className="reader-back-btn"
            onClick={onClose}
          >
            <ArrowLeft size={15} /> Back to Journal
          </button>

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

        <header className="reader-header">
          <div className="reader-kicker">
            <span>{article.tag}</span>
            <span>·</span>
            <span>{article.language === 'hi' ? 'Hindi' : 'English'}</span>
            <span>·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="reader-title hindi-text">{article.title}</h1>
          <p className="reader-summary hindi-text">{article.summary}</p>

          <div className="reader-byline">
            <span>By {article.author}</span>
            <span>·</span>
            <span>{article.date}</span>
          </div>
        </header>

        <div className="reader-body hindi-text">
          {(article.body || []).map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}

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
