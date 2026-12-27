import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

export const LEGAL_TABS = [
  { id: 'about', label: 'About Us' },
  { id: 'editorial', label: 'Editorial Policy' },
  { id: 'copyright', label: 'Copyright & Takedown' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Disclaimer' },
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
  const name = SITE_CONFIG.name;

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
          <h2>{name} — Publication Info &amp; Policies</h2>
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
              <h3>About {name}</h3>
              <p>
                <strong>{name}</strong> ({domain}) is an independent, English-language
                global strategic explainer journal published by{' '}
                <strong>{SITE_CONFIG.parentOrg}</strong>, offering research-based,
                non-partisan analysis across geopolitics, international relations, global
                economics, public policy, trade, technology, security and energy.
              </p>
              <p>
                Our coverage examines strategic developments worldwide—including the United
                States, China, the European Union, the United Kingdom, Russia, the Middle
                East, the Asia-Pacific, Africa, Latin America and India—grounded in
                official primary sources, multilateral institutions and factual research
                rather than breaking-news noise.
              </p>
              <ul>
                <li>
                  <strong>Six Core Categories:</strong> Geopolitics &amp; International
                  Relations, Global Economy &amp; Finance, Policy &amp; Governance, Trade
                  &amp; Investment, Technology &amp; Strategic Industries, and Security
                  &amp; Energy.
                </li>
                <li>
                  <strong>Editorial Independence:</strong> {name} is not affiliated with,
                  endorsed by, or run on behalf of any government, political party,
                  regulatory body or multilateral institution.
                </li>
                <li>
                  <strong>Format:</strong> Structured explainers covering background,
                  institutional mechanics, economic and geopolitical implications, key
                  takeaways, discussion questions and verifiable public references.
                </li>
                <li>
                  <strong>Reader Experience:</strong> Clean, distraction-free English
                  reading experience with no mandatory login or reader account required.
                </li>
              </ul>
            </>
          )}

          {activePage === 'editorial' && (
            <>
              <h3>Editorial Policy, Sourcing &amp; Corrections</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                Every article on {name} is researched from publicly available information
                and drafted originally in our own words with a commitment to accuracy,
                neutrality, and balance.
              </p>
              <ul>
                <li>
                  <strong>Primary Public Sources:</strong> Whenever possible, we cite
                  official government portals, parliamentary records, judicial documents,
                  central bank publications, regulatory bodies, and international
                  institutions (such as the UN or WTO) in each article&apos;s{' '}
                  <em>Sources &amp; References</em> section.
                </li>
                <li>
                  <strong>Neutrality &amp; Multiple Perspectives:</strong> On policy,
                  economic, legal, and geopolitical issues, we present supporting
                  arguments alongside valid criticisms or concerns so readers can form
                  their own informed views.
                </li>
                <li>
                  <strong>Bills vs. Laws &amp; Evolving Data:</strong> Proposed bills,
                  policy drafts, and preliminary estimates are clearly distinguished from
                  enacted laws or final official figures.
                </li>
                <li>
                  <strong>Editorial Imagery:</strong> Cover visuals labelled{' '}
                  <em>Editorial Photo</em> or <em>Illustration</em> are illustrative
                  editorial graphics created for contextual storytelling and are not
                  presented as eyewitness press photographs of specific news events.
                </li>
                <li>
                  <strong>Language &amp; Standards:</strong> All articles and interface
                  elements are published in clear, internationally accessible English with
                  consistent factual and editorial standards.
                </li>
                <li>
                  <strong>Corrections Policy:</strong> If you notice a factual error,
                  typographical mistake, or outdated statistic, please email{' '}
                  <a href={`mailto:${email}`}>{email}</a> with the article URL and an
                  official reference so we can verify and update the piece promptly.
                </li>
                <li>
                  <strong>AI Assistant Notice:</strong> The optional <em>Ask AI</em>{' '}
                  assistant helps readers explore {name}&apos;s published archive and
                  general-knowledge topics. AI responses are generated automatically and
                  may occasionally contain inaccuracies—always verify critical facts with
                  primary official sources.
                </li>
              </ul>
            </>
          )}

          {activePage === 'copyright' && (
            <>
              <h3>Copyright, Fair Dealing &amp; Takedown Policy</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                {name} respects the intellectual property rights of creators, publishers,
                and institutions under the <strong>Indian Copyright Act, 1957</strong> and
                applicable international copyright principles.
              </p>
              <ul>
                <li>
                  <strong>No Reproduction of Third-Party Articles:</strong> We do not copy,
                  scrape, or republish copyrighted news reports, opinion columns, or
                  paywalled text from newspapers, agencies, or other websites.
                </li>
                <li>
                  <strong>Facts, Ideas &amp; Fair Dealing:</strong> Underlying news facts,
                  public laws, parliamentary proceedings, court rulings, and official
                  statistics are not protected by copyright as facts. Our explainers
                  present independent analysis and educational commentary consistent with
                  fair-dealing principles (Section 52 of the Indian Copyright Act, 1957).
                </li>
                <li>
                  <strong>Rights in Our Original Content:</strong> Original articles,
                  summaries, translations, and layouts published on {domain} belong to{' '}
                  {name}. Readers are welcome to share article links freely with proper
                  attribution. Copying full articles or bulk republishing without prior
                  written permission is not permitted.
                </li>
                <li>
                  <strong>Trademarks &amp; Official Names:</strong> Names of ministries,
                  laws, companies, regulators, and international bodies appear solely for
                  factual, informational, and educational identification. All trademarks
                  belong to their respective owners.
                </li>
              </ul>
              <p>
                <strong>Copyright Notice &amp; Takedown Procedure:</strong> If you believe
                any text, image, or link on {domain} infringes your copyright or other
                legal rights, please email <a href={`mailto:${email}`}>{email}</a> with:
              </p>
              <ul>
                <li>The exact URL of the article or page on {domain}.</li>
                <li>
                  A clear description of the copyrighted work and proof of ownership or
                  authority to act on behalf of the rights holder.
                </li>
                <li>Your full name, organisation (if any), and contact information.</li>
              </ul>
              <p>
                All good-faith complaints are acknowledged within <strong>24 hours</strong>{' '}
                and reviewed promptly for correction, attribution, modification, or
                removal.
              </p>
            </>
          )}

          {activePage === 'privacy' && (
            <>
              <h3>Privacy Policy</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                {name} ({domain}) is committed to protecting reader privacy in line with
                India&apos;s <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>{' '}
                principles and international best practices.
              </p>
              <ul>
                <li>
                  <strong>No Mandatory Accounts:</strong> You can browse and read all
                  articles without creating an account, signing in, or providing your name
                  or phone number.
                </li>
                <li>
                  <strong>Browser Local Storage:</strong> Saved bookmarks, theme
                  (light/dark) and reading text size (A-/A+) are stored locally in your
                  own browser. We do not store this data in a central user database.
                </li>
                <li>
                  <strong>Advertising &amp; Cookies:</strong> To support free, independent
                  publishing, {name} may display third-party advertisements (such as
                  Google AdSense) once approved. Third-party vendors, including Google,
                  may use cookies or similar technologies to serve ads based on prior
                  visits to this or other websites. You can manage or opt out of
                  personalised advertising at{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google Ads Settings
                  </a>{' '}
                  or{' '}
                  <a
                    href="https://www.aboutads.info/choices/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    aboutads.info
                  </a>
                  .
                </li>
                <li>
                  <strong>Hosting &amp; Security:</strong> This website is delivered via
                  Cloudflare Workers, which processes standard technical request data (such
                  as IP address and browser headers) strictly for security, DDoS
                  protection, caching, and reliable delivery.
                </li>
                <li>
                  <strong>Optional AI Features:</strong> If you voluntarily use{' '}
                  <em>Ask AI</em>, your question and relevant article text are processed
                  by Cloudflare Workers AI to generate a response. Please do not enter
                  sensitive personal, financial, legal, or confidential information into
                  the chat.
                </li>
                <li>
                  <strong>Communications &amp; Data Rights:</strong> If you email us for
                  feedback, corrections, or grievances, we use your email solely to respond
                  and resolve your request. You may request correction or deletion of your
                  emailed contact details anytime by writing to{' '}
                  <a href={`mailto:${email}`}>{email}</a>.
                </li>
                <li>
                  <strong>Policy Updates:</strong> We may update this Privacy Policy as
                  features (such as analytics or advertising) evolve. Changes will always
                  be reflected on this page with an updated date.
                </li>
              </ul>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <h3>Terms of Use &amp; Legal Disclaimer</h3>
              <p className="legal-updated">Last updated: December 2026</p>
              <p>
                By accessing or reading {domain}, you agree to use {name} in accordance
                with these terms.
              </p>
              <ul>
                <li>
                  <strong>Informational &amp; Educational Purpose Only:</strong> All
                  content—including articles covering economy, taxation, banking,
                  insurance, law, geopolitics, public policy, environment, and
                  technology—is provided strictly for general awareness and educational
                  understanding. Nothing on this site constitutes legal, financial, tax,
                  investment, medical, or professional advice.
                </li>
                <li>
                  <strong>Accuracy &amp; Changes Over Time:</strong> While we make every
                  effort to verify facts from public primary sources at publication,
                  laws, bills, tariffs, court rulings, and official statistics can change
                  afterward. Readers should verify current status with the relevant
                  official authority before making decisions.
                </li>
                <li>
                  <strong>No Warranties &amp; Limitation of Liability:</strong> This site
                  and its optional AI tools are provided on an &ldquo;as is&rdquo; basis
                  without warranties of any kind. {name} is not liable for any direct or
                  indirect loss resulting from reliance on informational content,
                  AI-generated summaries/translations, or third-party links.
                </li>
                <li>
                  <strong>External Links:</strong> Outbound links to official portals and
                  public institutions are provided for reference convenience only; we do
                  not control external websites or their privacy/content policies.
                </li>
                <li>
                  <strong>Acceptable Use:</strong> Automated scraping, attempts to disrupt
                  site security, or abusive use of our AI and translation endpoints are
                  prohibited.
                </li>
                <li>
                  <strong>Governing Law:</strong> These terms are governed by the laws of
                  India, and any dispute arising in connection with this publication shall
                  be subject to the jurisdiction of competent courts in India.
                </li>
              </ul>
            </>
          )}

          {activePage === 'contact' && (
            <>
              <h3>Contact &amp; Grievance Redressal</h3>
              <p>
                {name} welcomes reader feedback, topic suggestions, factual corrections,
                copyright notices, and formal grievances in line with applicable Indian
                digital publishing guidelines.
              </p>
              <div className="legal-contact-box">
                <p>
                  <strong>Publication:</strong> {name} ({domain})
                </p>
                <p>
                  <strong>Parent Organisation:</strong> {SITE_CONFIG.parentOrg}
                </p>
                <p>
                  <strong>Nature of Publication:</strong> Independent Global Strategic
                  Explainer Journal (English)
                </p>
                <p>
                  <strong>Owner &amp; Grievance Officer:</strong> {SITE_CONFIG.owner} (
                  {SITE_CONFIG.ownerRole})
                </p>
                <p>
                  <strong>Location:</strong> {SITE_CONFIG.location}
                </p>
                <p>
                  <strong>Editorial / Copyright / Grievance Email:</strong>{' '}
                  <a href={`mailto:${email}`}>{email}</a>
                </p>
                <p>
                  <strong>Acknowledgment Timeline:</strong> Within 24 hours of receipt.
                </p>
                <p>
                  <strong>Resolution Timeline:</strong> Within 15 days for grievance,
                  correction, or takedown requests.
                </p>
              </div>
              <p>
                To help us respond quickly, please include the relevant article URL, a
                brief description of your request, and any supporting official source or
                ownership document.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
