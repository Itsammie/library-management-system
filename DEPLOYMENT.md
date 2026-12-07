#### 2. `DEPLOYMENT.md`

```markdown
# Deployment Guide & Issue Resolution Log

## Architecture Overview

- **Database:** Cloud PostgreSQL (Neon)
- **Backend API (`api/`):** Node.js / NestJS hosted on Render (`https://library-management-api.onrender.com`)
- **Frontend Client (`client/`):** React + Vite static bundle hosted on Vercel (`https://library-management-system.vercel.app`)

## Deployment Steps

### 1. Cloud PostgreSQL & Prisma Migrations
1. Provisioned a managed PostgreSQL instance on Neon and copied the SSL connection string.
2. Applied production migrations with Prisma (`prisma migrate deploy --config prisma7.config.ts`) and seeded initial genres, 16 books, 5 study spaces, and `PATRON` / `LIBRARIAN` accounts via `npx prisma db seed`.

### 2. Backend Deployment (`api/` on Render)
1. Created a Render Web Service pointed to the `api` root directory.
2. Configured Build Command: `npm install && npx prisma generate --config prisma7.config.ts && npm run build`.
3. Configured Start Command: `npm run start:prod`.
4. Set environment variables `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_URL`.

### 3. Frontend Deployment (`client/` on Vercel)
1. Imported the GitHub repository into Vercel with Root Directory set to `client`.
2. Configured `VITE_API_URL` to point to the live Render API URL.
3. Built with `npm run build` (`vite build`) and deployed to production.

## Issues Encountered & Resolved

1. **Prisma CLI Version / Config Resolution (`CONFIG.SECTION_MISSING`):**
   - *Cause:* Newer `@prisma/composer` CLI intercepted `npx prisma dev`, expecting a `composer` block.
   - *Resolution:* Pinned `prisma@7.4.2` in `api/package.json` and configured `prisma7.config.ts` using `process.env.DATABASE_URL!`.
2. **UTF-8 BOM in Windows PowerShell Migration Files (`ERROR: syntax error at or near ""`):**
   - *Cause:* PowerShell `Out-File -Encoding utf8` prepended a byte-order mark to `migration.sql`.
   - *Resolution:* Generated migration SQL directly with `prisma migrate diff --output` and baselined with `prisma migrate resolve --applied`.
3. **Cross-Origin Requests Between Vercel and Render:**
   - *Cause:* Browser blocked API calls when `FRONTEND_URL` origin was not explicitly allowed.
   - *Resolution:* Configured `app.enableCors({ origin: process.env.FRONTEND_URL.split(','), credentials: true })` in `api/src/main.ts`.