# The Indian Dossier (`dainikaayam.com`)

Hindi news aggregator with an English interface, designed for **$0/month hosting** on **Cloudflare Pages**.

## Project Structure
- `src/App.jsx` — Main UI (English navigation, category tabs, search, saved bookmarks, dark/light mode)
- `src/index.css` — Responsive editorial styling with `Noto Sans Devanagari` for Hindi headlines
- `src/data/feeds.js` — Single config file for site details, categories, and public Hindi RSS feeds
- `functions/api/news.js` — Cloudflare Pages Function that fetches, parses, and caches RSS feeds for 15 minutes

## Local Development
```bash
npm install
npm run dev
```

## Deploy to Cloudflare Pages ($0/month)
1. Push this folder to a GitHub repository.
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and use:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**. Cloudflare automatically detects `functions/api/news.js` and serves live Hindi RSS feeds at `/api/news`.
5. In your Pages project → **Custom domains**, add `dainikaayam.com` and `www.dainikaayam.com`.
