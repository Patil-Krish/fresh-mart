# FreshMart

Hyperlocal organic grocery storefront and real-time order tracking platform deployed on **Cloudflare Workers + D1** with automated **GitHub Pages** frontend delivery.

## Live Deployments

- **Cloudflare Workers + D1 Edge App:** https://freshmart.sonupatil2606.workers.dev
- **GitHub Pages Storefront:** https://patil-krish.github.io/fresh-mart/

## Architecture

- **Frontend (`frontend/src`):** React 19 + Vite SPA with catalog search, variant selection, coupon validation, grounded AI shopping assistant, interactive Leaflet delivery map, live invoice receipts, and Admin ERP portal.
- **Edge Backend (`frontend/worker`):** Cloudflare Worker API backed by Cloudflare D1 (`freshmart-db`) with AES-256-GCM + PBKDF2-SHA512 password protection, 5-attempt persistent lockout, HMAC-SHA256 blind indexes, rate limiting, South Asia regional signup/phone enforcement (`IN`, `NP`, `BT`, `BD`, `LK`, `MV`, `MM`, `PK`), idempotent order placement, and daily scheduled D1 maintenance (`0 2 * * *` UTC).
- **CI/CD & Daily Monitoring (`.github/workflows/deploy.yml`, `.github/workflows/daily-task.yml`):** Verifies syntax, runs all 6 core unit test suites, lints with `oxlint`, deploys to GitHub Pages on `main`, and runs scheduled daily edge health, region, and security checks (`02:30` UTC / `08:00` IST).

## Local Checks & Daily Verification

```bash
npm run check
node --test test/auth-encryption.test.js test/auth-lockout.test.js test/freshmart.test.js test/tdd-coupon.test.js test/tracking.test.js test/assistant.test.js
cd frontend && npx oxlint src
node scripts/daily-edge-check.js
node scripts/multi-user-load-test.js 10
```

## Security

Secrets (`.dev.vars`, `backend/.env`, `JWT_SECRET`, API tokens) and runtime user/order JSON stores are excluded via `.gitignore` and never committed.
