# Prado Global — Redesigned Website

Premium construction materials supplier website, redesigned with a modern green/gold brand, full SEO/AEO/GEO setup, enquiry forms with email notifications, an enquiry cart (e-commerce flow) and an admin panel.

**Developed by [esitesz](https://esitesz.com)**

## Stack
- React + TypeScript + Vite
- Cloudflare Pages (SPA) + Pages Functions (API) + D1 (database)
- Resend (optional email notifications)
- JSON-LD structured data, llms.txt, sitemap.xml, robots.txt

## Local development
```bash
npm install
npm run dev
```
Forms and the admin panel work locally using browser storage fallback. Admin password (local): `prado2026`

## Production deployment (Cloudflare)
1. Push this repo to GitHub.
2. In Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git → select repo.
   - Build command: `npm run build`
   - Build output: `dist`
   - Or simply deploy with Wrangler: `npm run deploy`
3. Create the D1 database and apply the schema:
   ```bash
   npx wrangler d1 create prado-global-db
   # copy the returned database_id into wrangler.toml
   npx wrangler d1 execute prado-global-db --file=./schema.sql --remote
   ```
4. Set secrets (optional but recommended for email):
   ```bash
   npx wrangler pages secret put RESEND_API_KEY
   npx wrangler pages secret put NOTIFY_EMAIL
   ```
5. Add a custom domain `pradoglobal.in` in Pages → Custom Domains.

## SEO / AEO / GEO
- Per-page meta titles/descriptions via the `SEO` component.
- JSON-LD Organization + ItemList structured data.
- `public/llms.txt` for AI/LLM discoverability (AEO/GEO).
- `public/sitemap.xml` and `robots.txt`.
- Semantic HTML, fast static delivery on Cloudflare's global edge.

## Admin panel
Visit `/admin` (password `prado2026` locally, change via `ADMIN_PASSWORD` secret on the server). Manage enquiries, orders, statuses, and view site settings. The **Settings** tab has an ON/OFF switch for the e-commerce enquiry cart — turning it off hides the cart sitewide and shows direct "Request Quote" buttons instead.

## Content source
All text content was extracted from the original https://pradoglobal.in/ Canva site and is centralized in `src/data/site.ts` for easy editing.
