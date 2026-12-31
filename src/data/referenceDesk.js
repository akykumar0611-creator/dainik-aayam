// Verified Reference Desk data for The Strategic Folio.
// All central bank rates and figures are sourced exclusively from official primary institutions.

export const FIVE_NUMBERS_META = {
  dateLabel: '31 December 2026',
  title: 'Five Figures Shaping Today',
};

export const FIVE_NUMBERS_TODAY = [
  {
    value: '4.00–4.25%',
    label: 'U.S. Fed Policy Rate',
    detail: '+25 bps hike recorded in Dec FOMC minutes',
    articleId: 'fed-fomc-minutes-rate-hike-ai-inflation-december-2026',
  },
  {
    value: '$3.39B',
    label: 'UN 2027 Regular Budget',
    detail: 'Adopted 30 Dec, down from $3.45B in 2026',
    articleId: 'un-general-assembly-2027-regular-budget-3-39-billion',
  },
  {
    value: '16 Days',
    label: 'Proposed Ukraine Truce',
    detail: 'Continuous pause sought from 24 Dec to 8 Jan',
    articleId: 'european-leaders-ukraine-holiday-ceasefire-statement-2026',
  },
  {
    value: '$10B',
    label: 'GENIUS Act State Cap',
    detail: 'Threshold for state-regulated stablecoin issuers',
    articleId: 'us-treasury-genius-act-stablecoin-final-rule-2026',
  },
  {
    value: '$127B',
    label: 'WTO Services Savings',
    detail: 'Projected cut in global services trade costs',
    articleId: 'wto-services-domestic-regulation-philippines-2026',
  },
];

export const RATES_LAST_VERIFIED = '31 December 2026';

export const CENTRAL_BANK_RATES = [
  {
    economy: 'United States',
    code: 'USD',
    bank: 'Federal Reserve (FOMC)',
    rateLabel: 'Federal Funds Target Range',
    rate: '4.00% – 4.25%',
    lastMove: '+25 bps',
    moveDirection: 'up',
    effectiveDate: '9 Dec 2026',
    nextMeeting: 'Jan 2027',
    sourceLabel: 'Federal Reserve',
    sourceUrl: 'https://www.federalreserve.gov/monetarypolicy/fomcminutes20261209.htm',
  },
  {
    economy: 'Eurozone',
    code: 'EUR',
    bank: 'European Central Bank (ECB)',
    rateLabel: 'Deposit Facility Rate',
    rate: '2.75%',
    secondaryNote: 'Main Refinancing: 2.90%',
    lastMove: '+25 bps',
    moveDirection: 'up',
    effectiveDate: '23 Dec 2026',
    nextMeeting: '2027 schedule',
    sourceLabel: 'ECB',
    sourceUrl: 'https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261217~97b834c192.en.html',
  },
  {
    economy: 'United Kingdom',
    code: 'GBP',
    bank: 'Bank of England (BoE)',
    rateLabel: 'Official Bank Rate',
    rate: '4.00%',
    lastMove: 'Hold',
    moveDirection: 'flat',
    effectiveDate: '16 Dec 2026',
    nextMeeting: '4 Feb 2027',
    sourceLabel: 'Bank of England',
    sourceUrl: 'https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/december-2026',
  },
  {
    economy: 'Japan',
    code: 'JPY',
    bank: 'Bank of Japan (BoJ)',
    rateLabel: 'Overnight Call Rate',
    rate: '~1.50%',
    lastMove: '+25 bps',
    moveDirection: 'up',
    effectiveDate: '18 Dec 2026',
    nextMeeting: '2027 schedule',
    sourceLabel: 'Bank of Japan',
    sourceUrl: 'https://www.boj.or.jp/en/mopo/mpmdeci/mpr_2026/k261218b.pdf',
  },
  {
    economy: 'India',
    code: 'INR',
    bank: 'Reserve Bank of India (RBI)',
    rateLabel: 'Policy Repo Rate',
    rate: '6.00%',
    secondaryNote: 'SDF: 5.75% · MSF: 6.25%',
    lastMove: '+50 bps',
    moveDirection: 'up',
    effectiveDate: '4 Dec 2026',
    nextMeeting: '3–5 Feb 2027',
    sourceLabel: 'RBI',
    sourceUrl: 'https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=13775',
  },
];

export const POLICY_GLOSSARY = [
  {
    term: 'Policy Interest Rate (Repo Rate)',
    meaning:
      'The main interest rate a central bank charges commercial banks to borrow short-term money. Raising it makes loans costlier to cool inflation; lowering it supports borrowing and growth.',
    articleId: 'fed-fomc-minutes-rate-hike-ai-inflation-december-2026',
  },
  {
    term: 'Inflation (CPI & PCE)',
    meaning:
      'How fast everyday prices rise over time. Governments measure it with baskets of household goods and services such as CPI (Consumer Price Index) or PCE (used by the U.S. Federal Reserve).',
    articleId: 'fed-fomc-minutes-rate-hike-ai-inflation-december-2026',
  },
  {
    term: 'Tariff',
    meaning:
      'A government tax placed on goods imported from another country. Tariffs can protect local factories, raise government revenue, or push up prices for shoppers and importers.',
    articleId: 'china-2027-tariff-adjustment-ldc-africa-sodium-ion',
  },
  {
    term: 'Embargo',
    meaning:
      'A broad legal ban restricting trade, finance, or travel with a specific country. Unlike a military blockade that uses ships or force to seal borders, an embargo is enforced through law and banking rules.',
    articleId: 'us-cuba-sanctions-2026-embargo-diplomacy',
  },
  {
    term: 'Sanctions',
    meaning:
      'Economic or diplomatic penalties—such as asset freezes, trade limits, or travel bans—imposed by governments or bodies like the UN or EU to pressure another country to change policy.',
    articleId: 'european-leaders-ukraine-holiday-ceasefire-statement-2026',
  },
  {
    term: 'Most-Favoured-Nation (MFN)',
    meaning:
      'A core WTO rule requiring a country to treat all trading partners equally. If one member lowers a barrier or simplifies licensing rules, every other WTO member receives the same benefit.',
    articleId: 'wto-services-domestic-regulation-philippines-2026',
  },
  {
    term: 'Payment Stablecoin',
    meaning:
      'A digital token designed to stay equal in value to a regular currency like the U.S. dollar. Under the U.S. GENIUS Act, issuers must hold at least 1-to-1 identifiable reserves backing every coin.',
    articleId: 'us-treasury-genius-act-stablecoin-final-rule-2026',
  },
  {
    term: 'Extended Fund Facility (EFF)',
    meaning:
      'A multi-year loan programme run by the International Monetary Fund (IMF) for countries facing serious economic or balance-of-payments strain, tied to agreed budget and policy reforms.',
    articleId: 'imf-ukraine-1-6-billion-eff-review-2026',
  },
  {
    term: 'Non-Performing Loan (NPL)',
    meaning:
      'A bank loan on which the borrower has stopped making scheduled payments for an extended period. A high NPL ratio weakens banks and makes it harder for businesses to get new credit.',
    articleId: 'bangladesh-crisis-petrapole-benapole-india-diplomacy-2026',
  },
  {
    term: 'GATS (Services Trade Agreement)',
    meaning:
      'The General Agreement on Trade in Services—the WTO rulebook covering cross-border trade in services such as banking, shipping, IT, telecom, consulting, and tourism.',
    articleId: 'wto-services-domestic-regulation-philippines-2026',
  },
  {
    term: 'Extradition Treaty',
    meaning:
      'A formal agreement between two countries setting the legal rules for handing over a person accused or convicted of a crime in one country who is living in the other.',
    articleId: 'bangladesh-crisis-petrapole-benapole-india-diplomacy-2026',
  },
  {
    term: 'Ceasefire Verification',
    meaning:
      'Neutral monitoring used during a truce to confirm that both sides actually stop fighting and to record who broke the rules if attacks resume.',
    articleId: 'european-leaders-ukraine-holiday-ceasefire-statement-2026',
  },
];
