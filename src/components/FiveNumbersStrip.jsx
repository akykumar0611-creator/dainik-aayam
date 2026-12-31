import React from 'react';
import { FIVE_NUMBERS_META, FIVE_NUMBERS_TODAY } from '../data/referenceDesk.js';

export default function FiveNumbersStrip({ onOpenArticleId }) {
  return (
    <section className="five-numbers-section" aria-label="Five figures shaping today">
      <div className="five-numbers-header">
        <span className="five-numbers-kicker">{FIVE_NUMBERS_META.title}</span>
        <span className="five-numbers-date">{FIVE_NUMBERS_META.dateLabel}</span>
      </div>
      <div className="five-numbers-grid">
        {FIVE_NUMBERS_TODAY.map((item) => (
          <button
            key={item.label}
            type="button"
            className="five-number-card"
            onClick={() => onOpenArticleId(item.articleId)}
          >
            <span className="five-number-value">{item.value}</span>
            <span className="five-number-label">{item.label}</span>
            <span className="five-number-detail">{item.detail}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
