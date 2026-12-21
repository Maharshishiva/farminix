# Farminix — From Farm to Family

Full-stack e-commerce storefront, customer APIs, and admin console for **Farminix Private Limited** (Guntur, Andhra Pradesh).

## Tech Stack
- **Frontend & Backend:** Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4)
- **Database:** PostgreSQL 16 (via `pg`, schema auto-initialized from `database/schema.sql`; falls back to an in-memory store in local dev when `DATABASE_URL` is unset)
- **Payments:** Cash on Delivery (COD) + optional Razorpay integration
- **Deployment:** Hostinger VPS KVM 2 (Docker Compose + Nginx + Let's Encrypt SSL) with GitHub Actions auto-deploy

## Local Development
```bash
npm install
cp .env.example .env.local   # fill ADMIN_PASSWORD & ADMIN_SESSION_SECRET (and optional DATABASE_URL / Razorpay keys)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality Checks & Smoke Tests
```bash
npm run typecheck
npm run lint
npm run build
npm run test:api   # runs scripts/qa-smoke.mjs against http://localhost:3000 (or BASE_URL)
```

## Production Deployment (Hostinger VPS KVM 2)
1. Clone this repository to `/opt/farminix` on your VPS.
2. Copy `.env.example` to `.env` and fill in `POSTGRES_PASSWORD`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
3. Run:
   ```bash
   chmod +x deploy/setup-kvm2.sh && sudo ./deploy/setup-kvm2.sh
   sudo certbot --nginx -d farminix.in -d www.farminix.in
   ```
4. Add `VPS_HOST`, `VPS_USER`, and `VPS_SSH_KEY` as GitHub Repository Secrets so pushes to `main` automatically build, deploy, and health-check via `.github/workflows/deploy.yml`.
