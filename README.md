# Prado Global — Operations-ready website

Modern, fast website for Prado Global with a full content CMS, email-code admin login, enquiry pipeline, quotation tool, rate limiting, security headers and India/global compliance pages.

**Developed by [esitesz](https://esitesz.com)**

## Run locally
```bash
npm install
npm run dev
```
The site works with bundled content and browser storage when Cloudflare functions are not running.

## Console (hidden path)
Default: **`/pgl-console`** — it is deliberately not `/admin`. Change the path any time in **Console → Website Content → Settings**, then update `robots.txt`.

Login is email + one-time code (no password):
- Set `ADMIN_EMAILS` (comma-separated) in Cloudflare secrets. Default: `info@pradoglobal.in`.
- With `RESEND_API_KEY` set, the code is emailed.
- For local testing, set `DEV_MODE=true` as a Pages env var and leave Resend unset — the code is shown on screen. **Never enable DEV_MODE in production.**

Session cookie: `httpOnly`, `Secure` on HTTPS, `SameSite=Strict`, 7 days. All logins and changes are recorded in the activity log.

## What the console does
| Tool | Purpose |
|---|---|
| Overview | Lead/order counts, weekly enquiries, service breakdown, activity feed |
| Enquiries | Pipeline with status (new → contacted → quoted → won/lost), priority, assignee, internal notes, CSV export |
| Orders | Order status and CSV export |
| Quotations | Build a quote from the product catalogue, set validity, print/PDF from browser |
| Website Content | Edit **all** site text, product catalogue, founders, cities, FAQs, contact details, images, SEO text and legal labels — changes publish instantly |
| Activity Log | Audit trail of logins, updates, exports, quotes and content edits |
| Settings | E-commerce ON/OFF, console path, security and deployment status |

Turning e-commerce OFF hides the cart sitewide and swaps "Add to Enquiry" for direct quote buttons.

## Compliance included
- `/privacy` — DPDP Act 2023 (India) rights, grievance officer, GDPR rights, retention
- `/terms` — terms of use, quotes, delivery, governing law
- `/cookies` — strictly necessary session cookie disclosure
- Cookie notice shown on first visit
- Explicit privacy-consent checkbox on quote and cart forms, stored with each record
- `robots.txt` hides the console path; console pages are `noindex`

## Security
- Email OTP login, 10-minute codes, max 5 attempts, email allowlist
- Rate limits on login request/verify, enquiries and orders (D1-backed)
- Signed sessions with `SESSION_SECRET`, hashed OTPs and session tokens in D1
- Input length limits, HTML stripping, strict field whitelists on admin updates
- Security headers via `public/_headers` (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy)
- No secrets in the client bundle

## Deploy (two options)

### Option A — GitHub Actions (recommended)
1. Push this repo to GitHub.
2. Copy `docs/deploy-workflow.yml` to `.github/workflows/deploy.yml` in the repo (the pushing token here does not have the `workflow` scope, so it is kept as a template).
3. Add repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
4. Every push to `main`/`master` builds and deploys automatically.

### Option B — Wrangler
```bash
bash scripts/setup.sh     # creates D1, applies schema, sets secrets
npm run deploy
```

Then add the custom domain `pradoglobal.in` in Cloudflare Pages → Custom Domains.

D1 database name: `prado-global-db`. Schema: `schema.sql`. Build: `npm run build`, output: `dist`.

## Stack
React + TypeScript + Vite · Cloudflare Pages Functions + D1 · Resend (optional email) · JSON-LD, llms.txt, sitemap.xml.
