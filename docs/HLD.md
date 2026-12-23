# High-Level Design (HLD) — AstroLogical Solutions

## 1. System Overview
**AstroLogical Solutions** is a full-stack e-commerce and integrated astrology services platform built as a React + Vite SPA served alongside an Express Node.js backend (`server.ts`, with serverless wrapper `api/index.ts` for Vercel).

It serves two tightly integrated customer journeys:
1. **Product-First Spiritual E-Commerce** — browsing, filtering, comparing, and purchasing gemstones, Rudraksha, malas, bracelets, crystals, puja essentials, Vastu items, and related spiritual products with variant selection, GST invoicing, coupon validation, shipping PIN serviceability, order tracking, wishlist, and returns.
2. **Integrated Astrology Services** — personal astrology, numerology, and Vastu consultations, free Kundali chart generation with optional PDF summary, Navagraha reference guide, and educational articles.

## 2. Architectural Layers
```text
Browser (React 19 + TypeScript + Tailwind CSS v4)
  ├── Storefront SPA (code-split via React.lazy; HomePage eager)
  ├── Admin Operations Console (RBAC, 2FA, analytics, catalog, orders, sales)
  ├── Client Contexts: StoreContext (state & API), LanguageContext (35 languages)
  └── Lazy Modules: Three.js 3D viewer, ExcelJS export
         │
         │ HTTPS / JSON (/api/v1/*)
         ▼
Express Backend (server.ts / Vercel Serverless api/index.ts)
  ├── /api/v1/* REST Router (server/routes/apiV1.ts)
  ├── /api/v1/gemini-chat (server/routes/geminiChat.ts — AstroBot guide)
  ├── Hostinger Catalog Bridge (server/services/hostingerBridge.ts)
  ├── PDF Generators (invoicePdf.ts, kundaliPdf.ts)
  ├── Payment & Shipping Adapters (PayU, Razorpay, Shiprocket)
  └── Persistence Layer (server/db.ts — node:sqlite)
         │
         ├── Local SQLite file (dev / single-node)
         └── Turso Cloud libSQL over HTTPS (server/services/tursoSync.ts)
```

## 3. Core Architectural Principles
- **Product-First UX**: Storefront leads with serene warm-ivory editorial product photography, real database categories, and an immediate balanced product grid; astrology services remain accessible in a dedicated navigation menu and editorial section.
- **No Fabricated Data**: Categories, counts, reviews, discounts, and bestseller labels strictly reflect underlying database / API flags.
- **Dual Persistence Support**: SQLite runs locally for fast synchronous reads and writes while `tursoSync.ts` synchronizes allowlisted tables to Turso Cloud over HTTPS for serverless persistence across Vercel invocations.
- **Hostinger Sync**: Pulls live products, categories, blogs, and consultation services from the configured Hostinger catalog origin without overwriting local orders or admin configuration.
- **Code Splitting**: Heavy libraries (`three`, `exceljs`) and secondary routes are dynamically loaded to keep initial storefront JavaScript compact.

## 4. Security & Access Control
- HttpOnly session cookies for customer and staff authentication; RBAC guards (`staffGuard`, `ownerGuard`) protect admin mutation routes.
- Rate limits on auth, OTP send, orders, payments, and public form endpoints.
- Parameterized SQL queries throughout `server/db.ts` and `tursoSync.ts` with an explicit table allowlist for cloud sync.
- Secrets (payment keys, Turso token, Gemini API key, JWT/session secret) are read solely from server-side environment variables.
