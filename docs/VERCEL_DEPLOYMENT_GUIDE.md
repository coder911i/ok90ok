# Astro Logical™ Solutions — Vercel Deployment Guide

## Architecture Summary & Critical Hosting Constraint

This repository is a full-stack TypeScript application:
- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 (`dist/`) — deploys natively on Vercel Static/CDN.
- **Backend:** Express 4 (`server.ts`, wrapped for Vercel in `api/index.ts`).
- **Database:** **Turso Cloud (libSQL over HTTPS)** when `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` are set (recommended for Vercel Serverless), falling back to local SQLite (`node:sqlite` -> `data/store.db`) for local development.
- **File Uploads:** Local disk (`uploads/studio`, or `/tmp/als-uploads` on Vercel; migrate media uploads to object storage if admins upload assets directly on Vercel).

> **PERSISTENT DATABASE ON VERCEL (TURSO):**
> `server/services/tursoSync.ts` is already wired into `StoreDatabase` and `server.ts`.
> 1. Create a free database on **Turso** (`turso.tech`), copy its **Database URL** (`libsql://...`) and create a **Read/Write Auth Token**.
> 2. Add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in **Vercel → Project Settings → Environment Variables** (never commit them to GitHub or paste them into chat).
> 3. Redeploy Vercel. Verify `GET /api/v1/health` reports:
>    - `"database": "turso"`
>    - `"driver": "turso-libsql"`
>    - `"persistence": "turso-cloud"`
>
> **Note:** Your existing Hostinger backend (`HOSTINGER_BACKEND_URL`) continues syncing catalog/categories/blogs through `server/services/hostingerBridge.ts` — keep `vercel.json` pointing `/api/(.*)` to `/api/index`.

---

## Step-by-Step Vercel Setup

1. **Runtime Version**
   - `.nvmrc` pins Node `22` and `package.json` declares `"engines": { "node": "22.x" }`.
   - Confirm Project Settings → General → **Node.js Version** is set to **22.x** in Vercel.

2. **Build Settings (Auto-detected from `vercel.json`)**
   - Framework Preset: `Vite`
   - Install Command: `npm install`
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Environment Variables (Vercel → Settings → Environment Variables)**
   Configure separately for Preview and Production (never commit `.env`):
   - **Mandatory:** `NODE_ENV=production`, `FRONTEND_URL`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `JWT_SECRET` (≥32 random chars), `ADMIN_EMAIL`, `ADMIN_PASSCODE`, `HOSTINGER_BACKEND_URL`.
   - **AI Assistant (AstroBot):** `GEMINI_API_KEY`.
   - **Payments (at least one):** `PAYU_MODE`, `PAYU_MERCHANT_KEY`, `PAYU_MERCHANT_SALT`, `PAYU_SURL`, `PAYU_FURL` **or** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`.
   - **Shipping:** `SHIPROCKET_DRIVER=live`, `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_PICKUP_LOCATION`, `SHIPROCKET_PICKUP_POSTCODE`.
   - **Auth & Messaging (recommended):** `GOOGLE_CLIENT_ID`, `SMS_DRIVER=msg91`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`.
   - **Invoice Identity:** `INVOICE_SELLER_LEGAL_NAME`, `INVOICE_SELLER_ADDRESS`, `INVOICE_SELLER_GSTIN`.
   - **Keep `ALLOW_DEMO_SEED=false`** in Production so fake/demo records are never seeded.

4. **Custom Domain & DNS**
   - Add `astrologicalsolutions.in` and `www.astrologicalsolutions.in` in Vercel → Domains.
   - Update `FRONTEND_URL`, `PAYU_SURL`, `PAYU_FURL`, and Google OAuth Authorized Origins to match the exact live domain.
   - Enable HTTPS redirect (automatic on Vercel).

5. **Post-Deploy Verification Checklist**
   - `GET /api/v1/health` returns `200`, `status: "ok"`, expected `integrations` booleans.
   - `GET /api/v1/ready` returns `200`, `ready: true`.
   - Verify official brand logo loads (`/favicon.png`), header/footer/mobile menu/language switcher work cleanly.
   - Confirm no fake orders, customers, or demo revenue appear in Admin Dashboard.
   - Run one sandbox payment end-to-end and verify webhook updates payment status to `Paid` and generates GST PDF invoice.
   - Set up external uptime monitoring on `/api/v1/health` and daily database backups.

## Rollback Plan
- In Vercel → Deployments, select the previous healthy deployment and click **Promote to Production** (instant rollback).
- For persistent backend/DB changes, always take a snapshot via `GET /api/v1/admin/backup` (Owner auth) or back up `data/store.db` before upgrading.
