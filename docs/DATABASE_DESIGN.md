# Database Design — AstroLogical Solutions

## 1. Engine & Sync Strategy
- **Primary Local Engine**: Node.js built-in `node:sqlite` (`server/db.ts`), configured with `PRAGMA busy_timeout = 5000` and `PRAGMA synchronous = NORMAL`.
- **Serverless Cloud Persistence**: Turso Cloud (libSQL over HTTPS) via `server/services/tursoSync.ts`. Only explicitly allowlisted tables (`TURSO_SYNC_TABLES`) are synced, using parameterized queries and `_turso_sync_meta` version tracking.
- **Single Source of Truth**: `SCHEMA_SQL` in `server/db.ts` defines all relational tables and JSON document columns.

## 2. Tables
| Table | Purpose |
| :--- | :--- |
| `kv_collections` | Key-value JSON documents for storefront configs (`hero`, `announcements`, `banners`, `categories`, `faqs`, `studio_settings`, `consultants`, `seo_configs`, `why_choose_us`, `promo_popup`, `shipping_rules`, `whatsapp_config`) |
| `products` | Product catalog rows with indexed metadata and full JSON payload (variants, specs, authenticity, media gallery, `isBestSeller`, `isNewArrival`) |
| `inventory_ledger` | Audit trail of stock adjustments across sales, cancellations, restocks, and admin edits |
| `orders` | Order records including items, taxes (CGST/SGST/IGST), discounts, payment method/status, courier/AWB, and shipping address |
| `payment_logs` | Gateway initiation, webhook, and callback audit trail |
| `refunds` | Refund records linked to orders |
| `coupons` | Promo codes, limits, expiry dates, and redemption counts |
| `customers` | Customer profiles, contact info, saved metadata, and roles |
| `reviews` | Product reviews with rating value, moderation status, verified-purchase flag, helpful count, and admin reply |
| `consultations` | Astrology, numerology, and Vastu booking/enquiry records |
| `pod_requests` | Product-on-Demand custom sourcing requests, quotes, and decisions |
| `support_tickets` | Customer support tickets and reply threads |
| `contact_submissions` | General contact form submissions |
| `newsletter_subscribers` | Opt-in email subscribers, topic preferences, and status |
| `articles` | Journal / editorial guides (`Live` / `Draft`) |
| `audit_logs` | Admin operational audit trail |
| `otp_challenges` | Short-lived hashed OTP verification challenges |
| `admin_accounts` | Staff/owner credentials, password hashes, RBAC roles, and 2FA settings |
| `in_house_sales` | Offline / studio direct sales ledger |
| `sales_partners` | External sales partner profiles |
| `outsourced_sales` | Partner-attributed sales records |
| `partner_payouts` | Commission payout tracking |
| `schema_migrations` | Applied schema migration version history |

## 3. Data Integrity & Honesty Rules
- `sanitizeLegacyCopy()` in `server/db.ts` ensures outdated Rudraksha-only or technical Ayanamsa strings in `kv_collections` (`hero`, `announcements`) are upgraded cleanly to `AstroLogical Solutions` integrated messaging.
- Hostinger sync (`server/services/hostingerBridge.ts`) preserves genuine flags (`isBestSeller`, `isNewArrival`) from the source API and defaults to `false` when not provided—never manufacturing bestseller flags from array position or stock count.
- Verified reviews are gated by `status === 'Approved'` before appearing on the storefront or contributing to aggregate ratings.
