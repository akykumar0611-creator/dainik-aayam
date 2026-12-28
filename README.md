# The Strategic Folio (`strategicfolio.com`)

Independent, English-language global strategic explainer journal covering geopolitics, international relations, global economy, policy, trade, technology, security and energy — hosted at **$0/month** on **Cloudflare Workers**.

## Project Structure
- `src/App.jsx` — Main UI (English navigation, 6 global categories, search, date filters, saved bookmarks, dark/light mode)
- `src/data/siteConfig.js` — Publication identity, editorial categories, and contact configuration
- `src/data/articles.js` — Original, primary-source deep explainers and references
- `src/components/ArticleReaderModal.jsx` — Long-form reader modal with progress bar, font sizing, and share controls
- `src/components/LegalModal.jsx` — Institutional & policy pages (About, Editorial Policy, Copyright, Privacy, Terms, Contact & Grievance)
- `src/components/NewsChatbot.jsx` — Optional *Ask AI* assistant powered by Cloudflare Workers AI
- `worker/index.js` — Cloudflare Worker entry point (static assets, API routing, CORS, and security headers)
- `scripts/generate-sitemap.mjs` — Generates `public/sitemap.xml` during build

## Local Development
```bash
npm install
npm run dev
```

## Build & Deployment ($0/month)
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Custom domains:** `strategicfolio.com` and `www.strategicfolio.com`
- Deployed automatically via **Cloudflare Workers** from `main`.
