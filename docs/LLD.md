# Low-Level Design (LLD) — AstroLogical Solutions

## 1. Frontend Architecture
- **Entry & Routing**: `src/App.tsx` manages hash-based routing (`#/{route}`), keeping `HomePage` eager and lazy-loading secondary storefront and admin pages inside `<Suspense>`.
- **Global State (`src/context/StoreContext.tsx`)**:
  - Hydrates catalog, categories, orders, reviews, articles, settings, hero config, and announcements via `GET /api/v1/bootstrap`.
  - Persists only client shopping conveniences (`cart`, `wishlist`, `recentlyViewed`, `addresses`, guest order keys) in `localStorage`.
  - Updates `<title>`, meta description, canonical URL, OpenGraph tags, and JSON-LD structured data on route changes via `src/services/analytics.ts`.
- **Localization (`src/context/LanguageContext.tsx`)**:
  - Supports 35 languages with immediate dictionary translations for core navigation/hero copy (`en`, `hi`, `ta`) and dynamic Google Translate loading for additional locales.
- **Layout Shell (`src/components/StorefrontLayout.tsx`)**:
  - Slim dismissible announcement bar, single-line desktop navigation (`Shop`, `Gemstones`, `Rudraksha`, `Spiritual Products`, `Astrology Services`, `About Us`, `Contact`), expandable search drawer, account menu, cart badge, mobile drawer, mobile bottom dock, footer, AstroBot widget, and admin-controlled promo popup.
- **Homepage (`src/pages/HomePage.tsx`)**:
  - Split warm-ivory daylight hero (`hero_spiritual_collection_1798045094896.jpg`) with product-first CTAs.
  - Real database category grid (`Shop by Category`), prioritizing populated categories.
  - Balanced Featured Products grid with category filter tabs (`All` spreads across populated categories).
  - Honest `Best Sellers` section rendered strictly when `product.isBestSeller` is true; distinct `New Arrivals` section rendered when `product.isNewArrival` is true.
  - Calm `Astrology Solutions` editorial band linking to Personal Consultations, Free Birth Chart (Kundali), Numerology, and Vastu.
  - `Why Choose AstroLogical Solutions` pillars + courier partners + Brand Story strip.
  - `Verified Reviews` (rendered only if approved reviews exist or Google review URL is configured) and `Guides & Insights` (live articles only).
- **Product Card (`src/components/ui/ProductCard.tsx`)**:
  - `aspect-[4/3]` photo container, wishlist toggle, unboxed category label, aligned INR price/MRP/discount row, stock status text, and `Select Options` or `Details` + `Add to Bag` actions.

## 2. Backend Modules
- **`server.ts`**: Express server setup, security headers, API router mount, static serving of `dist/` in production, Vite middleware in dev (with `server.ws: { server: options.httpServer }` when `DISABLE_HMR !== 'true'`), and graceful `SIGINT`/`SIGTERM` shutdown.
- **`api/index.ts`**: Vercel serverless adapter wrapping the Express app; resets `initPromise = null` if cold-start initialization fails.
- **`server/db.ts`**: `StoreDatabase` backed by `node:sqlite` (`PRAGMA busy_timeout = 5000`, `PRAGMA synchronous = NORMAL`). Runs `SCHEMA_SQL`, seeds defaults when empty, and runs `sanitizeLegacyCopy()` to prevent outdated Rudraksha-only or Ayanamsa homepage strings from resurfacing.
- **`server/services/tursoSync.ts`**: HTTPS libSQL synchronization layer with explicit table allowlist (`TURSO_SYNC_TABLES`), transactional write buffering, `_turso_sync_meta` version tracking, and `libsql://` → `https://` normalization.
- **`server/services/hostingerBridge.ts`**: Pulls catalog data from `https://astrologicalsolutions.astrologicalsolutions.in` (or configured env override), maps HTML descriptions to plain text, resolves media URLs, and maps `isBestSeller`/`isNewArrival` strictly from real API flags.
- **`server/utils/invoicePdf.ts` & `server/utils/kundaliPdf.ts`**: `pdfkit` server-side PDF generators using `AstroLogical Solutions` branding (keeping Lahiri Ayanamsa calculation disclosure inside the Kundali PDF report).

## 3. Build & Code Splitting (`vite.config.ts`)
- Custom Vite plugin `copy-unbundled-src-assets` copies `src/assets` to `dist/src/assets` on build so root-relative `/src/assets/images/...` paths resolve consistently in dev, production, and Node runtime tests.
- Rolldown `codeSplitting.groups` separates `react-vendor`, `lucide-vendor`, `three-vendor`, and `exceljs-vendor`.
- `src/utils/excel.ts` dynamically imports `exceljs` only on export.
- `ThreeArtifactViewer.tsx` and `SolarSystem3D.tsx` dynamically import `RoomEnvironment` (and `GLTFLoader` only when `modelUrl` is provided).
