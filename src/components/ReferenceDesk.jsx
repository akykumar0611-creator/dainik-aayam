import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Landmark, Search } from 'lucide-react';
import {
  CENTRAL_BANK_RATES,
  POLICY_GLOSSARY,
  RATES_LAST_VERIFIED,
} from '../data/referenceDesk.js';

export default function ReferenceDesk({ onOpenArticleId }) {
  const [activeTab, setActiveTab] = useState('rates');
  const [termQuery, setTermQuery] = useState('');

  const filteredTerms = useMemo(() => {
    const q = termQuery.trim().toLowerCase();
    if (!q) return POLICY_GLOSSARY;
    return POLICY_GLOSSARY.filter(
      (item) =>
        item.term.toLowerCase().includes(q) || item.meaning.toLowerCase().includes(q)
    );
  }, [termQuery]);

  return (
    <section
      id="reference-desk"
      className="ref-desk-section"
      aria-label="Reference Desk: World Interest Rates and Simple Word Meanings"
    >
      <div className="ref-desk-header">
        <div>
          <span className="ref-desk-kicker">Reference Desk</span>
          <h2 className="ref-desk-title">
            {activeTab === 'rates' ? 'World Interest Rates' : 'Simple Word Meanings'}
          </h2>
          <p className="ref-desk-subtitle">
            {activeTab === 'rates'
              ? `Official central bank policy rates, verified from primary releases (${RATES_LAST_VERIFIED}).`
              : 'Plain two-line explanations of common policy, trade, and economics terms.'}
          </p>
        </div>

        <div className="ref-desk-tabs" role="tablist" aria-label="Reference sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rates'}
            className={`ref-tab-btn ${activeTab === 'rates' ? 'active' : ''}`}
            onClick={() => setActiveTab('rates')}
          >
            <Landmark size={14} />
            <span>Interest Rates</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'glossary'}
            className={`ref-tab-btn ${activeTab === 'glossary' ? 'active' : ''}`}
            onClick={() => setActiveTab('glossary')}
          >
            <BookOpen size={14} />
            <span>Word Meanings</span>
          </button>
        </div>
      </div>

      {activeTab === 'rates' ? (
        <div className="rates-table-wrap">
          <table className="rates-table">
            <thead>
              <tr>
                <th>Economy</th>
                <th>Central Bank</th>
                <th>Policy Rate</th>
                <th>Last Move</th>
                <th>Effective</th>
                <th>Next Meeting</th>
                <th>Official Source</th>
              </tr>
            </thead>
            <tbody>
              {CENTRAL_BANK_RATES.map((row) => (
                <tr key={row.code}>
                  <td data-label="Economy">
                    <span className="rate-economy">{row.economy}</span>
                    <span className="rate-code">{row.code}</span>
                  </td>
                  <td data-label="Central Bank">
                    <div className="rate-cell-value">
                      <div className="rate-bank">{row.bank}</div>
                      <div className="rate-label">{row.rateLabel}</div>
                    </div>
                  </td>
                  <td data-label="Policy Rate">
                    <div className="rate-cell-value">
                      <div className="rate-value">{row.rate}</div>
                      {row.secondaryNote && (
                        <div className="rate-secondary">{row.secondaryNote}</div>
                      )}
                    </div>
                  </td>
                  <td data-label="Last Move">
                    <span className={`rate-move-badge ${row.moveDirection}`}>
                      {row.lastMove}
                    </span>
                  </td>
                  <td data-label="Effective" className="rate-meta">{row.effectiveDate}</td>
                  <td data-label="Next Meeting" className="rate-meta">{row.nextMeeting}</td>
                  <td data-label="Source">
                    <a
                      href={row.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rate-source-link"
                    >
                      <span>{row.sourceLabel}</span>
                      <ExternalLink size={12} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <div className="glossary-search-wrap">
            <Search size={14} className="glossary-search-icon" />
            <input
              type="search"
              className="glossary-search-input"
              placeholder="Search words (tariff, repo, sanctions)..."
              value={termQuery}
              onChange={(e) => setTermQuery(e.target.value)}
              aria-label="Search glossary terms"
            />
          </div>

          {filteredTerms.length === 0 ? (
            <div className="glossary-empty">
              No matching word found. Try searching &ldquo;tariff&rdquo;, &ldquo;repo&rdquo;, or &ldquo;sanctions&rdquo;.
            </div>
          ) : (
            <div className="glossary-grid">
              {filteredTerms.map((item) => (
                <article key={item.term} className="glossary-card">
                  <h3 className="glossary-term">{item.term}</h3>
                  <p className="glossary-meaning">{item.meaning}</p>
                  <button
                    type="button"
                    className="glossary-link-btn"
                    onClick={() => onOpenArticleId(item.articleId)}
                  >
                    Read related explainer →
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
