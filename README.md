# FreshMart

Hyperlocal organic grocery storefront and real-time order tracking platform deployed on **Cloudflare Workers + D1** with automated **GitHub Pages** frontend delivery.

## Live Deployments

- **Cloudflare Workers + D1 Edge App:** https://freshmart.sonupatil2606.workers.dev
- **GitHub Pages Storefront:** https://patil-krish.github.io/fresh-mart/

## Architecture

- **Frontend (`frontend/src`):** React 19 + Vite SPA with catalog search, variant selection, coupon validation, interactive Leaflet delivery map, live invoice receipts, and Admin ERP portal.
- **Edge Backend (`frontend/worker`):** Cloudflare Worker API backed by Cloudflare D1 (`freshmart-db`) with PBKDF2-SHA512 password hashing, AES-256-GCM field encryption, HMAC-SHA256 blind indexes, rate limiting, idempotent order placement, and daily scheduled D1 maintenance (`0 2 * * *` UTC).
- **CI/CD (`.github/workflows/deploy.yml`):** Verifies syntax, runs unit tests, lints with `oxlint`, and deploys the static frontend bundle to GitHub Pages on `main`.

## Local Checks

```bash
npm run check
node --test test/auth-encryption.test.js test/freshmart.test.js test/tdd-coupon.test.js test/tracking.test.js
cd frontend && npx oxlint src
```

## Security

Secrets (`.dev.vars`, `backend/.env`, `JWT_SECRET`, API tokens) and runtime user/order JSON stores are excluded via `.gitignore` and never committed.
