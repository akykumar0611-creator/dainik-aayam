import React from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG, SOURCES_BY_EDITION } from '../data/feeds.js';

export const LEGAL_TABS = [
  { id: 'about', label: 'About Us' },
  { id: 'sources', label: 'Sources & Policy' },
  { id: 'copyright', label: 'Copyright & Removal' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Use' },
  { id: 'contact', label: 'Contact & Grievance' },
];

export default function LegalModal({ activePage, onSelectPage, onClose }) {
  if (!activePage) return null;

  const email = SITE_CONFIG.contactEmail;
  const domain = SITE_CONFIG.domain;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Site information and legal policies"
    >
      <div className="modal-panel legal-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{SITE_CONFIG.name} — Site Info &amp; Policies</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="legal-tabs" aria-label="Policy sections">
          {LEGAL_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`legal-tab-btn ${activePage === tab.id ? 'active' : ''}`}
              onClick={() => onSelectPage(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="legal-content">
          {activePage === 'about' && (
            <>
              <h3>About {SITE_CONFIG.name}</h3>
              <p>
                <strong>{SITE_CONFIG.name}</strong> ({domain}) is an independent news
                aggregator designed to help readers discover, compare, and catch up on
                Hindi and Global English headlines in a clean, distraction-free layout.
              </p>
              <p>
                We are <strong>not</strong> a traditional newsroom or publisher of original
                news articles. All news items are automatically gathered from publicly
                available RSS feeds published by established media organizations. Every
                headline credits its original publisher and links directly to the full
                article on the publisher&apos;s website.
              </p>
              <ul>
                <li><strong>Editions:</strong> Hindi (HI) and Global English (EN)</li>
                <li><strong>Updates:</strong> Refreshed automatically every ~15 minutes</li>
                <li><strong>Reader Privacy:</strong> No account, login, or tracking required</li>
              </ul>
            </>
          )}

          {activePage === 'sources' && (
            <>
              <h3>News Sources &amp; Editorial Policy</h3>
              <p>
                {SITE_CONFIG.name} displays headlines, publication times, and brief RSS
                snippets strictly from publicly accessible feeds. We do not alter the
                source&apos;s original headline or bypass any paywalls.
              </p>
              <h4>Hindi Edition (HI)</h4>
              <p>{SOURCES_BY_EDITION.hi.join(' · ')}</p>
              <h4>Global English Edition (EN)</h4>
              <p>{SOURCES_BY_EDITION.en.join(' · ')}</p>
              <h4>Automated Features &amp; AI Summaries</h4>
              <p>
                Trending topics and multi-source story grouping are generated automatically
                from headline text. Optional on-demand <em>Explain / Simple Hindi</em>{' '}
                summaries and the <em>Ask AI</em> chat assistant run only when clicked by
                a reader and rely exclusively on the visible RSS headline and short snippet.
                AI outputs are automated aids and may occasionally contain inaccuracies;
                always verify details by reading the original publisher&apos;s article.
              </p>
            </>
          )}

          {activePage === 'copyright' && (
            <>
              <h3>Copyright, Attribution &amp; Source Removal (DMCA)</h3>
              <p>
                All copyrights, trademarks, headlines, and excerpts belong solely to their
                respective publishers and authors. {SITE_CONFIG.name} claims no ownership
                over third-party news content and provides clear attribution with direct
                links back to original publisher websites.
              </p>
              <p>
                If you are a copyright owner or authorized representative of a publisher
                and wish to have your RSS feed removed or modified on {domain}, please
                email us at{' '}
                <a href={`mailto:${email}`}>{email}</a> with:
              </p>
              <ul>
                <li>Your name, publication name, and official contact details</li>
                <li>The specific RSS feed URL or article link(s) in question</li>
                <li>A brief statement confirming your authorization</li>
              </ul>
              <p>
                Valid removal requests are handled promptly — typically acknowledged within
                24–48 hours and resolved within 15 days.
              </p>
            </>
          )}

          {activePage === 'privacy' && (
            <>
              <h3>Privacy Policy</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                {SITE_CONFIG.name} respects your privacy and is designed to collect as
                little data as possible, in alignment with India&apos;s Digital Personal
                Data Protection (DPDP) principles and global privacy standards.
              </p>
              <ul>
                <li>
                  <strong>No Accounts or Cookies for Tracking:</strong> You do not need to
                  create an account, sign in, or share personal details to read the news.
                </li>
                <li>
                  <strong>Browser Local Storage:</strong> Saved bookmarks, read status,
                  theme (light/dark), edition (HI/EN), and <em>My Feed</em> preferences
                  are stored locally inside your own browser and are not uploaded to any
                  database we control.
                </li>
                <li>
                  <strong>AI Assistant &amp; Infrastructure:</strong> This site is hosted
                  on Cloudflare Workers, which may process standard network metadata
                  (such as IP address and request logs) for security and caching. When you
                  voluntarily use <em>Ask AI</em> or <em>Explain</em>, your prompt and the
                  visible headlines are sent to Cloudflare Workers AI to generate a reply.
                </li>
                <li>
                  <strong>External Links:</strong> Clicking a news link takes you to the
                  publisher&apos;s website, which has its own privacy policy.
                </li>
              </ul>
              <p>
                For privacy questions, contact{' '}
                <a href={`mailto:${email}`}>{email}</a>.
              </p>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <h3>Terms of Use</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                By accessing {domain}, you agree to use the site for lawful, personal, and
                non-commercial reading purposes.
              </p>
              <ul>
                <li>
                  <strong>No Warranty:</strong> News feeds and automated AI summaries are
                  provided &ldquo;as is&rdquo; without warranties of completeness,
                  timeliness, or accuracy.
                </li>
                <li>
                  <strong>Third-Party Content:</strong> {SITE_CONFIG.name} is not
                  responsible for the content, opinions, advertisements, or availability
                  of external publisher websites linked from this platform.
                </li>
                <li>
                  <strong>Changes:</strong> We may update sources, features, or these
                  policies at any time without prior notice.
                </li>
              </ul>
            </>
          )}

          {activePage === 'contact' && (
            <>
              <h3>Contact &amp; Grievance Redressal</h3>
              <p>
                We welcome reader feedback, publisher inquiries, correction pointers, and
                takedown or grievance requests.
              </p>
              <div className="legal-contact-box">
                <p>
                  <strong>Platform:</strong> {SITE_CONFIG.name} ({domain})
                </p>
                <p>
                  <strong>Contact / Grievance Email:</strong>{' '}
                  <a href={`mailto:${email}`}>{email}</a>
                </p>
                <p>
                  <strong>Response Timeline:</strong> Acknowledgment within 24–48 hours;
                  resolution within 15 days for grievance or removal requests.
                </p>
              </div>
              <p className="legal-note">
                Note: For factual corrections inside a specific news article, please also
                contact the original publisher linked directly on that story card.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
