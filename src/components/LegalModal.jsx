import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

export const LEGAL_TABS = [
  { id: 'about', label: 'About Us' },
  { id: 'editor', label: 'About the Editor' },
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
      aria-label="Publication information and policies"
    >
      <div className="modal-panel legal-modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header legal-modal-header">
          <div>
            <p className="legal-brand-kicker">
              Institutional Information
            </p>
            <h2>{name}</h2>
          </div>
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
              <p className="legal-lead">
                <strong>{name}</strong> ({domain}) is an English-language
                journal of policy, geopolitics, and global economics.
              </p>
              <p>
                Built for readers who value clarity over breaking-news noise, we publish
                structured, research-led explainers that unpack how global institutions,
                markets, treaties, and public policies actually work. Every piece is
                written to stand on primary evidence, clear context, and a calm,
                non-partisan editorial voice.
              </p>

              <h4>Editorial Mandate</h4>
              <div className="legal-grid">
                <div className="legal-card">
                  <strong>Global Scope</strong>
                  <p>
                    Coverage spans the United States, China, the European Union, the
                    United Kingdom, Russia, the Middle East, the Asia-Pacific, Africa,
                    Latin America, and India.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Primary-Source Discipline</strong>
                  <p>
                    Explainers draw on official public records, legislation, central bank
                    reports, multilateral bodies, and verifiable institutional data.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Six Core Desks</strong>
                  <p>
                    Geopolitics &amp; IR, Global Economy &amp; Finance, Policy &amp;
                    Governance, Trade &amp; Investment, Tech &amp; Strategic Industries,
                    and Security &amp; Energy.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Editorial Independence</strong>
                  <p>
                    Published independently with no affiliation to, endorsement from, or
                    funding by any government, political party, or regulatory authority.
                  </p>
                </div>
              </div>


              <h4>About the Editor</h4>
              <div className="editor-profile-card">
                <div className="editor-profile-top">
                  <div className="editor-profile-avatar" aria-hidden="true">
                    AK
                    <span className="editor-profile-avatar-bar" />
                  </div>
                  <div className="editor-profile-identity">
                    <div className="editor-profile-name">{SITE_CONFIG.owner}</div>
                    <div className="editor-profile-role">
                      Founder, Editor &amp; Publisher &middot; {name}
                    </div>
                    <div className="editor-profile-tags">
                      <span className="editor-profile-tag">
                        B.A. in Geography &amp; Economics
                      </span>
                      <span className="editor-profile-tag">{SITE_CONFIG.location}</span>
                    </div>
                  </div>
                </div>

                <div className="editor-profile-body">
                  <p>
                    {SITE_CONFIG.owner} holds a Bachelor of Arts in Geography and
                    Economics. Combining spatial understanding of borders, resources, and
                    trade corridors with macroeconomic analysis, he founded{' '}
                    <strong>{name}</strong> to make global policy and geopolitics clear
                    for everyday readers.
                  </p>
                  <p>
                    His editorial focus centers on primary-source verification&mdash;
                    building structured explainers anchored directly to official government
                    records, legislation, central bank releases, and multilateral
                    institutions rather than fast-moving headlines.
                  </p>
                </div>

                <div className="editor-profile-footer">
                  <div className="editor-profile-focus">
                    <span>Focus Desks:</span> Geopolitics &middot; Economy &middot;
                    Trade &middot; Public Policy
                  </div>
                  <div className="editor-profile-links">
                    <button
                      type="button"
                      className="editor-profile-more-btn"
                      onClick={() => onSelectPage('editor')}
                    >
                      Read full profile &rarr;
                    </button>
                  </div>
                </div>
              </div>

              <div className="legal-meta-bar">
                <span><strong>Format:</strong> Long-form Explainers</span>
                <span><strong>Language:</strong> English</span>
                <span><strong>Access:</strong> Open &amp; Account-Free</span>
              </div>
            </>
          )}

          {activePage === 'editor' && (
            <>
              <div className="editor-hero">
                <div className="editor-hero-avatar" aria-hidden="true">
                  AK
                  <span className="editor-profile-avatar-bar" />
                </div>
                <div className="editor-hero-info">
                  <span className="editor-hero-kicker">Editor &amp; Founder Profile</span>
                  <h3 className="editor-hero-name">{SITE_CONFIG.owner}</h3>
                  <p className="editor-hero-role">
                    Founder, Editor &amp; Publisher &middot; {name}
                  </p>
                  <div className="editor-profile-tags">
                    <span className="editor-profile-tag">
                      B.A. in Geography &amp; Economics
                    </span>
                    <span className="editor-profile-tag">{SITE_CONFIG.location}</span>
                    <span className="editor-profile-tag">Continuous Learner</span>
                  </div>
                </div>
              </div>

              <h4>My Story</h4>
              <p className="legal-lead">
                I am {SITE_CONFIG.owner}, a graduate in Geography and Economics who is
                actively building deeper knowledge across geopolitics, global economics,
                and international policy.
              </p>
              <p>
                My academic background taught me to look at the world through two lenses
                at once: geography&mdash;borders, chokepoints, resources, and trade
                routes&mdash;and economics&mdash;inflation, central banks, public budgets,
                and development. Over time, I realized how closely those two subjects
                shape almost every major headline in global affairs.
              </p>
              <p>
                I started <strong>{name}</strong> as a disciplined space to keep learning,
                reading original documents, and organizing what I study into clear,
                well-sourced explainers that anyone can read without noise or sensational
                language. I am not writing as a distant pundit; I am an earnest student of
                global affairs committed to doing the homework carefully and sharing it
                transparently.
              </p>

              <h4>What I Study &amp; Cover</h4>
              <div className="legal-grid">
                <div className="legal-card">
                  <strong>Geopolitics &amp; Borders</strong>
                  <p>
                    How treaties, strategic corridors, regional diplomacy, and international
                    law connect nations and manage disputes.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Global Economy &amp; Central Banks</strong>
                  <p>
                    Official policy rate decisions, inflation trends, multilateral lending
                    programmes, and household economic impacts.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Trade &amp; Connectivity</strong>
                  <p>
                    Free trade agreements, WTO rulebooks, tariffs, maritime routes, and
                    major cross-border infrastructure projects.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Public Policy &amp; Institutions</strong>
                  <p>
                    How governments, parliaments, regulators, and bodies like the UN, IMF,
                    and World Bank turn policy into action.
                  </p>
                </div>
              </div>

              <h4>How I Approach This Journal</h4>
              <ul className="editor-principles">
                <li>
                  <strong>Primary sources first:</strong> I anchor every explainer to
                  official government releases, legislation, central bank minutes, courts,
                  and multilateral organizations rather than secondhand commentary.
                </li>
                <li>
                  <strong>Calm, balanced tone:</strong> I try to understand competing
                  perspectives fairly instead of taking loud partisan sides.
                </li>
                <li>
                  <strong>Open to learning &amp; correction:</strong> Good research means
                  staying humble. Whenever a fact evolves or a reader points out an error,
                  I verify it and correct the record transparently.
                </li>
              </ul>

              <h4>Connect With Me</h4>
              <div className="editor-connect-box">
                <p>
                  Readers, fellow learners, researchers, and feedback are always welcome.
                  Feel free to reach out for editorial notes, corrections, or thoughtful
                  discussion.
                </p>
                <div className="editor-connect-links">
                  <a className="footer-channel-pill" href={`mailto:${email}`}>
                    <span>Email:</span>
                    <span className="footer-channel-handle">{email}</span>
                  </a>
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
                </div>
              </div>

              <div className="legal-meta-bar">
                <span><strong>Editor:</strong> {SITE_CONFIG.owner}</span>
                <span><strong>Education:</strong> B.A., Geography &amp; Economics</span>
                <span><strong>Region:</strong> {SITE_CONFIG.location}</span>
              </div>
            </>
          )}

          {activePage === 'editorial' && (
            <>
              <h3>Editorial Policy, Sourcing &amp; Corrections</h3>
              <p className="legal-updated">Effective Date: December 2026</p>
              <p className="legal-lead">
                Our editorial charter reflects internationally recognized journalism
                principles: primary-source accuracy, impartial balance, right of reply,
                and transparent correction when facts evolve.
              </p>

              <h4>1. Sourcing &amp; Verification</h4>
              <ul>
                <li>
                  <strong>Official Primary Records:</strong> Every explainer prioritizes
                  publicly verifiable documents—government ministries, legislative
                  records, courts, central banks, regulators, and international bodies
                  (such as the UN, WTO, and IMF)—listed in each article&apos;s{' '}
                  <em>Sources &amp; References</em> section.
                </li>
                <li>
                  <strong>Original Writing:</strong> All analysis is researched and
                  drafted independently in our own words rather than reproducing
                  third-party news reporting.
                </li>
                <li>
                  <strong>Proposals vs. Enacted Law:</strong> Draft bills, policy
                  consultations, and preliminary estimates are clearly distinguished from
                  enacted statutes and final audited figures.
                </li>
              </ul>

              <h4>2. Balance &amp; Non-Partisan Charter</h4>
              <ul>
                <li>
                  <strong>Multiple Perspectives:</strong> On contested economic, legal,
                  and geopolitical issues, we lay out the strongest arguments on each side
                  so readers can form independent conclusions.
                </li>
                <li>
                  <strong>Editorial Imagery:</strong> Cover visuals are illustrative
                  editorial images created strictly for conceptual context and are not
                  presented as eyewitness or documentary press photographs of specific
                  events.
                </li>
                <li>
                  <strong>Editorial Workflow:</strong> {name} publishes structured,
                  research-led explainers and analytical briefings. Modern digital and
                  AI-assisted tools may support research and drafting workflows; all
                  facts are anchored to verifiable official primary sources and subject to
                  editorial review.
                </li>
                <li>
                  <strong>AI Assistant Disclosure:</strong> The optional <em>Ask AI</em>{' '}
                  feature assists readers in navigating {name}&apos;s published archive
                  and background concepts. Automated responses may occasionally contain
                  omissions; readers should verify consequential details against primary
                  sources.
                </li>
              </ul>

              <h4>3. Corrections &amp; Updates</h4>
              <p>
                When a factual error, typographical mistake, or outdated figure is
                identified, we verify it against official records and update the article
                promptly. To report an issue, write to{' '}
                <a href={`mailto:${email}`}>{email}</a> with the article URL and a
                supporting reference.
              </p>
            </>
          )}

          {activePage === 'copyright' && (
            <>
              <h3>Copyright, Fair Dealing &amp; Takedown Policy</h3>
              <p className="legal-updated">Effective Date: December 2026</p>
              <p className="legal-lead">
                {name} respects intellectual property rights worldwide
                under the <strong>Berne Convention</strong>, applicable international
                frameworks (including U.S. <strong>DMCA</strong> notice-and-takedown
                principles), and the <strong>Indian Copyright Act, 1957</strong>.
              </p>

              <h4>Ownership &amp; Permitted Use</h4>
              <ul>
                <li>
                  <strong>Original Content:</strong> All original explainers, analytical
                  frameworks, summaries, editorial layouts, and brand assets published on{' '}
                  {domain} are owned by {name}.
                </li>
                <li>
                  <strong>Sharing &amp; Citation:</strong> Readers, educators, and
                  researchers may freely share links to {domain} and quote brief
                  excerpts with clear attribution and a link back to the original page.
                  Full-article reproduction, automated scraping, or commercial
                  republishing requires prior written permission.
                </li>
                <li>
                  <strong>Respect for Third-Party Rights:</strong> We do not copy or
                  republish copyrighted articles, paywalled columns, or press photographs
                  from external publishers. References to public laws, rulings, and
                  official statistics reflect non-copyrightable facts and fair-dealing
                  commentary under Section 52 of the Indian Copyright Act, 1957.
                </li>
                <li>
                  <strong>Trademarks:</strong> Names of institutions, governments,
                  regulators, and companies appear solely for informational
                  identification and remain the property of their respective owners.
                </li>
              </ul>

              <h4>Notice &amp; Takedown Procedure</h4>
              <p>
                If you believe any text, visual, or reference on {domain} infringes your
                rights, please submit a written notice to{' '}
                <a href={`mailto:${email}`}>{email}</a> including:
              </p>
              <ul>
                <li>The exact URL of the content on {domain}.</li>
                <li>
                  A description of the protected work and proof of ownership or
                  authority to act for the rights holder.
                </li>
                <li>Your full name, organisation (if applicable), and contact details.</li>
              </ul>
              <p className="legal-note">
                Good-faith notices are acknowledged within <strong>24 hours</strong> and
                reviewed promptly for attribution, revision, or removal.
              </p>
            </>
          )}

          {activePage === 'privacy' && (
            <>
              <h3>Privacy Policy</h3>
              <p className="legal-updated">Effective Date: December 2026</p>
              <p className="legal-lead">
                {name} ({domain}) respects reader privacy
                worldwide in alignment with the <strong>EU/UK GDPR</strong>,{' '}
                <strong>California CCPA/CPRA</strong> principles, and India&apos;s{' '}
                <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>.
              </p>

              <h4>Information We Handle</h4>
              <ul>
                <li>
                  <strong>No Mandatory Accounts:</strong> Every article on {domain} is
                  accessible without registration, login credentials, or collecting your
                  name or phone number.
                </li>
                <li>
                  <strong>Local Browser Storage:</strong> Reader preferences—such as
                  bookmarked articles, reading text size (A-/A+), and light/dark theme—
                  are stored strictly in your own browser&apos;s local storage and are
                  not synced to a central user database.
                </li>
                <li>
                  <strong>Infrastructure &amp; Security:</strong> {domain} is delivered
                  via Cloudflare Workers, which processes standard technical request
                  metadata (such as IP address and browser headers) strictly for routing,
                  caching, DDoS mitigation, and platform security.
                </li>
                <li>
                  <strong>Optional AI Assistant:</strong> When you voluntarily use{' '}
                  <em>Ask AI</em>, your query and relevant article context are processed
                  by Cloudflare Workers AI to generate a reply. Please avoid submitting
                  sensitive personal, legal, financial, or confidential data.
                </li>
                <li>
                  <strong>Advertising &amp; Cookies:</strong> To sustain free,
                  independent publishing, {name} may serve third-party advertising (such
                  as Google AdSense). Third-party vendors may use cookies
                  to display ads based on prior visits. You may adjust or opt out of
                  personalised ads through{' '}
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
              </ul>

              <h4>Your Rights &amp; Inquiries</h4>
              <p>
                We do <strong>not</strong> sell or rent readers&apos; personal
                information. If you email us regarding editorial feedback, corrections,
                or a grievance, your contact details are used solely to respond to and
                resolve your inquiry. Regardless of location, you may request access,
                correction, erasure, or restriction of emailed correspondence at any time
                by writing to <a href={`mailto:${email}`}>{email}</a>.
              </p>
              <p className="legal-note">
                This policy may be updated periodically as site features evolve; the
                effective date above always reflects the latest published version.
              </p>
            </>
          )}

          {activePage === 'terms' && (
            <>
              <h3>Terms of Use &amp; Legal Disclaimer</h3>
              <p className="legal-updated">Effective Date: December 2026</p>
              <p className="legal-lead">
                By accessing or using {domain}, you agree to be bound by the terms set
                out below governing {name}.
              </p>

              <ul>
                <li>
                  <strong>Informational Purpose Only:</strong> All explainers, briefings,
                  and data points across geopolitics, economics, policy, trade,
                  technology, security, and energy are published solely for general
                  awareness and educational understanding. Nothing on this site
                  constitutes legal, tax, financial, investment, or professional
                  advice.
                </li>
                <li>
                  <strong>Evolving Information:</strong> While every effort is made to
                  verify facts against primary public sources at publication, statutes,
                  treaties, tariffs, court rulings, and macroeconomic data change over
                  time. Always verify current status with the relevant official
                  authority.
                </li>
                <li>
                  <strong>No Warranties &amp; Limitation of Liability:</strong> {domain}{' '}
                  and its optional AI features are provided on an &ldquo;as is&rdquo;
                  basis without warranties of any kind. {name} is not liable for any
                  direct or indirect loss arising from reliance on
                  published content, AI-generated summaries, or external links.
                </li>
                <li>
                  <strong>External References:</strong> Links to official government
                  portals, regulators, and international institutions are provided for
                  verification and reference only. We are not responsible for external
                  sites or their policies.
                </li>
                <li>
                  <strong>Acceptable Use:</strong> Automated scraping, attempts to
                  interfere with site infrastructure, or abusive traffic targeting our AI
                  assistant endpoints are strictly prohibited.
                </li>
                <li>
                  <strong>Governing Law &amp; Global Access:</strong> These terms are
                  governed by the laws of India, where the publisher is based, and
                  disputes are subject to the jurisdiction of competent courts in India.
                  Readers accessing {domain} from other countries remain responsible for
                  complying with applicable local laws.
                </li>
              </ul>
            </>
          )}

          {activePage === 'contact' && (
            <>
              <h3>Contact &amp; Grievance Redressal</h3>
              <p className="legal-lead">
                We welcome correspondence from readers and partners worldwide—including
                editorial corrections, business and sponsorship inquiries, right-of-reply
                requests, copyright/DMCA notices, and formal grievances.
              </p>

              <div className="legal-contact-box">
                <p>
                  <strong>Publication:</strong> {name} ({domain})
                </p>
                <p>
                  <strong>Editorial Desk:</strong> Global Policy, Geopolitics &amp;
                  Economy (English)
                </p>
                <p>
                  <strong>Grievance Officer:</strong> {SITE_CONFIG.owner} · Owner &amp;
                  Editor
                </p>
                <p>
                  <strong>Location:</strong> {SITE_CONFIG.location}
                </p>
                <p>
                  <strong>Editorial &amp; Grievance Email:</strong>{' '}
                  <a href={`mailto:${email}`}>{email}</a>
                </p>
                <p>
                  <strong>Business &amp; Partnerships:</strong>{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(
                      `Business Inquiry — ${name}`
                    )}`}
                  >
                    {SITE_CONFIG.businessEmail}
                  </a>
                </p>
                <p>
                  <strong>Official Channels:</strong>{' '}
                  <a href={SITE_CONFIG.xUrl} target="_blank" rel="noopener noreferrer">
                    X ({SITE_CONFIG.xHandle})
                  </a>{' '}
                  ·{' '}
                  <a
                    href={SITE_CONFIG.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>{' '}
                  ·{' '}
                  <a href="/rss.xml" target="_blank" rel="noopener noreferrer">
                    RSS
                  </a>
                </p>
                <p>
                  <strong>Framework:</strong> Grievance redressal maintained in
                  accordance with the IT Rules, 2021.
                </p>
              </div>

              <h4>Desks &amp; Response Standards</h4>
              <div className="legal-grid">
                <div className="legal-card">
                  <strong>Editorial &amp; Corrections</strong>
                  <p>
                    Topic suggestions, factual corrections, and source updates. Include
                    the article URL and an official reference link.
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Business &amp; Partnerships</strong>
                  <p>
                    Sponsorships, advertising, licensing, and media collaborations. Write
                    to{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.businessEmail}?subject=${encodeURIComponent(
                        `Business Inquiry — ${name}`
                      )}`}
                    >
                      {SITE_CONFIG.businessEmail}
                    </a>
                    .
                  </p>
                </div>
                <div className="legal-card">
                  <strong>Copyright &amp; Grievances</strong>
                  <p>
                    Formal complaints and takedown notices are acknowledged within{' '}
                    <strong>24 hours</strong> and resolved within{' '}
                    <strong>15 days</strong>.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
