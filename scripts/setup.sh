#!/usr/bin/env bash
set -euo pipefail

echo "== Prado Global · Cloudflare setup =="

if ! npx wrangler whoami >/dev/null 2>&1; then
  echo "Please login first: npx wrangler login"
  exit 1
fi

echo
echo "1) Create the D1 database (copy the database_id into wrangler.toml):"
echo "   npx wrangler d1 create prado-global-db"
echo
read -r -p "Enter the D1 database_id from the step above: " DB_ID
if [ -n "$DB_ID" ]; then
  sed -i.bak "s/REPLACE_WITH_YOUR_D1_DATABASE_ID/$DB_ID/" wrangler.toml
  rm -f wrangler.toml.bak
  echo "   database_id saved to wrangler.toml"
fi

echo
echo "2) Applying schema..."
npx wrangler d1 execute prado-global-db --file=./schema.sql --remote

echo
echo "3) Set secrets (type values when prompted):"
echo "   Super Admin is always admin@esitesz.com."
npx wrangler pages secret put SESSION_SECRET
npx wrangler pages secret put ADMIN_EMAILS
npx wrangler pages secret put EMAIL_WEBHOOK_URL
npx wrangler pages secret put EMAIL_API_SECRET
npx wrangler pages secret put NOTIFY_EMAIL || true

echo
echo "4) Deploy:"
echo "   npm run deploy"
echo
echo "Done. Console: /<adminPath>  (change under Website Content → Settings)"
