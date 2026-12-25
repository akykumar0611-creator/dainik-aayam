import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

export const LEGAL_TABS = [
  { id: 'about', label: 'About Us' },
  { id: 'editorial', label: 'Editorial Policy' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Use' },
  { id: 'contact', label: 'Contact & Grievance' },
];

export default function LegalModal({ activePage, onSelectPage, onClose }) {
  useEffect(() => {
    if (!activePage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, onClose]);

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
          <h2>{SITE_CONFIG.name} — Publication Info</h2>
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
                <strong>{SITE_CONFIG.name}</strong> ({domain}) is an independent bilingual
                digital journal — <strong>not</strong> a news aggregator — publishing
                original, in-depth explainers, analysis, and guides in clear, everyday
                language.
              </p>
              <p>
                Whether an article is written in English or Hindi, readers can switch
                between <strong>EN</strong> and <strong>HI</strong> directly inside the
                article reader. Every piece avoids noisy breaking-news clutter and cites
                primary public references.
              </p>
              <ul>
                <li><strong>Languages:</strong> Read every article in English (EN) or Hindi (HI)</li>
                <li><strong>Format:</strong> Original in-depth explainers, guides &amp; analysis</li>
                <li><strong>Reader Experience:</strong> Clean, distraction-free layout, no login required</li>
              </ul>
            </>
          )}

          {activePage === 'editorial' && (
            <>
              <h3>Editorial Policy &amp; Corrections</h3>
              <p>
                Every article published on {SITE_CONFIG.name} is written in our own words
                with a focus on neutrality, clarity, and verifiable facts.
              </p>
              <ul>
                <li>
                  <strong>Primary Sources:</strong> Where possible, we link directly to
                  official releases, parliamentary records, regulatory bodies, and
                  international institutions in each article&apos;s{' '}
                  <em>Sources &amp; References</em> section.
                </li>
                <li>
                  <strong>English / Hindi Reading Option:</strong> When a reader switches
                  languages inside an article that does not yet have a manual translation,
                  our on-demand AI translator generates a reading version in the chosen
                  language. Always refer to the original language version for exact wording.
                </li>
                <li>
                  <strong>Corrections:</strong> If you spot a factual error or outdated
                  figure in any article, please email{' '}
                  <a href={`mailto:${email}`}>{email}</a> with the article link and source
                  so we can review and update it promptly.
                </li>
                <li>
                  <strong>AI Assistant:</strong> The optional <em>Ask AI</em> chat
                  assistant can answer questions using {SITE_CONFIG.name}&apos;s full
                  published archive as well as general knowledge, and may occasionally make
                  mistakes.
                </li>
              </ul>
            </>
          )}

          {activePage === 'privacy' && (
            <>
              <h3>Privacy Policy</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                {SITE_CONFIG.name} respects your privacy and collects as little data as
                possible, aligned with India&apos;s Digital Personal Data Protection (DPDP)
                principles and global privacy standards.
              </p>
              <ul>
                <li>
                  <strong>No Reader Accounts:</strong> You do not need to sign in or share
                  personal details to read any article.
                </li>
                <li>
                  <strong>Browser Local Storage:</strong> Saved bookmarks, theme
                  (light/dark), reading font size, and language preferences are stored
                  locally in your own browser and are not sent to any database we control.
                </li>
                <li>
                  <strong>Advertising &amp; Cookies:</strong> To support free independent
                  journalism, {SITE_CONFIG.name} may display third-party advertisements
                  (such as Google AdSense). Third-party vendors, including Google, may use
                  cookies or similar technologies to serve ads based on a user&apos;s prior
                  visits to this or other websites. You can manage or opt out of
                  personalised advertising at{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Ads Settings
                  </a>
                  .
                </li>
                <li>
                  <strong>Infrastructure &amp; AI:</strong> This site is hosted on
                  Cloudflare Workers, which may process standard network metadata for
                  security and caching. If you voluntarily use <em>Ask AI</em> or the
                  on-demand <em>EN / HI</em> article translator, the relevant article text
                  and your request are sent to Cloudflare Workers AI to generate the
                  response or translation.
                </li>
              </ul>
              <p>
                For privacy questions, contact <a href={`mailto:${email}`}>{email}</a>.
              </p>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <h3>Terms of Use</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                All original text published on {domain} is provided for personal,
                informational reading. You may share links to articles freely with proper
                attribution to {SITE_CONFIG.name}.
              </p>
              <ul>
                <li>
                  <strong>No Professional Advice:</strong> Articles covering economy,
                  technology, policy, or general awareness are for informational purposes
                  only and do not constitute financial, legal, or medical advice.
                </li>
                <li>
                  <strong>External References:</strong> Third-party reference links are
                  governed by their respective websites&apos; terms and policies.
                </li>
              </ul>
            </>
          )}

          {activePage === 'contact' && (
            <>
              <h3>Contact &amp; Grievance Redressal</h3>
              <p>
                We welcome reader feedback, topic suggestions, factual corrections, and
                grievance requests.
              </p>
              <div className="legal-contact-box">
                <p>
                  <strong>Publication:</strong> {SITE_CONFIG.name} ({domain})
                </p>
                <p>
                  <strong>Contact / Grievance Email:</strong>{' '}
                  <a href={`mailto:${email}`}>{email}</a>
                </p>
                <p>
                  <strong>Response Timeline:</strong> Acknowledgment within 24–48 hours;
                  resolution within 15 days for grievance or correction requests.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
