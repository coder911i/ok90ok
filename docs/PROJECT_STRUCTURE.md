# Project Structure — AstroLogical Solutions

```text
/
├── api/
│   └── index.ts                  # Vercel serverless Express entry point
├── docs/
│   ├── API_MAPPING.md            # /api/v1 endpoint inventory
│   ├── COMPLETE_PRODUCTION_READINESS_REPORT.md
│   ├── DATABASE_DESIGN.md        # SQLite + Turso Cloud schema reference
│   ├── HLD.md                    # High-Level Design
│   ├── LLD.md                    # Low-Level Design
│   ├── PRODUCTION_CREDENTIALS_CHECKLIST.md
│   ├── PROJECT_STRUCTURE.md      # This file
│   ├── TESTING_REPORT.md         # Build, lint, unit test & verification report
│   └── VERCEL_DEPLOYMENT_GUIDE.md
├── public/                       # Static root assets (favicon, robots.txt, llms.txt)
├── server/
│   ├── db.ts                     # node:sqlite database, SCHEMA_SQL, sanitization
│   ├── routes/
│   │   ├── apiV1.ts              # Primary REST API router
│   │   └── geminiChat.ts         # AstroBot assistant endpoint
│   ├── services/
│   │   ├── hostingerBridge.ts    # External Hostinger catalog sync
│   │   └── tursoSync.ts          # Turso Cloud libSQL HTTPS sync
│   ├── tests/                    # Automated server test suite (24 tests)
│   └── utils/
│       ├── env.ts                # Environment helpers
│       ├── invoicePdf.ts         # GST Tax Invoice PDF generator
│       ├── kundaliPdf.ts         # Janma Kundali summary PDF generator
│       └── logger.ts             # Structured server logger
├── src/
│   ├── assets/images/            # Generated & curated editorial/product photography
│   ├── components/
│   │   ├── ui/                   # Reusable GlassButton, GlassInput, ProductCard
│   │   ├── AdminLayout.tsx       # Admin console sidebar & shell
│   │   ├── CourierLogos.tsx      # Configured shipping partner badges
│   │   ├── ErrorBoundary.tsx     # Graceful React error boundary
│   │   ├── GeminiChatWidget.tsx  # Floating AstroBot & WhatsApp quick widget
│   │   ├── HoroscopeWheel3D.tsx  # Interactive wheel (used in astrology tools)
│   │   ├── LanguageSwitcher.tsx  # 35-language selector
│   │   ├── LazyThreeViewer.tsx   # Lazy-loaded Three.js artifact viewer wrapper
│   │   ├── SmartImage.tsx        # Image resolver with graceful fallback
│   │   ├── SolarSystem3D.tsx     # Lazy-loaded 3D solar system view
│   │   ├── StorefrontLayout.tsx  # Product-first header, dropdowns, drawer & footer
│   │   └── ThreeArtifactViewer.tsx
│   ├── context/
│   │   ├── LanguageContext.tsx   # EN/HI/TA dictionary + Google Translate bridge
│   │   └── StoreContext.tsx      # Central storefront state, routing, SEO & API client
│   ├── data/
│   │   └── seedData.ts           # IMAGE_MAP, initial config & seed records
│   ├── pages/                    # HomePage (eager) + 31 lazy-loaded storefront/admin pages
│   ├── services/
│   │   └── analytics.ts          # Dynamic SEO meta & Schema.org JSON-LD helpers
│   ├── types/
│   │   └── store.ts              # Shared TypeScript interfaces & unions
│   ├── utils/
│   │   └── excel.ts              # Dynamic exceljs workbook exporter
│   ├── App.tsx                   # Route switch & Suspense wrapper
│   ├── index.css                 # Tailwind v4 theme & warm-ivory base tokens
│   ├── main.tsx                  # React DOM entry
│   └── vite-env.d.ts             # Vite client type declarations
├── index.html                    # HTML entry with AstroLogical Solutions SEO/OG/JSON-LD
├── server.ts                     # Express + Vite middleware dev/prod server
├── vite.config.ts                # Vite 8 + Rolldown chunking & asset copy plugin
├── vercel.json                   # Vercel routing configuration
└── package.json                  # Dependencies & scripts
```
