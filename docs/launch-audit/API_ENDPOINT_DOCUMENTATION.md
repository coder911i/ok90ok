# API_ENDPOINT_DOCUMENTATION.md — Backend Route Inventory (101 Handlers)

Base prefix: `/api/v1` (mounted in `server.js`, implemented in `server/routes/apiV1.js` + `server/routes/geminiChat.js`).

## Auth & Accounts
- `POST /auth/login`, `POST /auth/signup`, `POST /auth/logout` — Customer session auth (`authRateLimit`).
- `POST /auth/otp/send`, `POST /auth/otp/verify` — Email/WhatsApp OTP challenges (`otpSendLimit` / `authRateLimit`).
- `POST /auth/google` — Google OAuth token verification.
- `GET /auth/admin/status`, `POST /auth/admin/bootstrap`, `POST /auth/admin/login`, `POST /auth/admin/verify-2fa` — Admin authentication & 2FA.
- `PUT /users/:id/role` (`ownerGuard`) — Role management.

## Catalog, Categories & Media
- `GET /bootstrap` — Initial storefront hydration.
- `GET /categories`, `PUT /categories` (`staffGuard`).
- `GET /products`, `/products/best-sellers`, `/products/featured`, `/products/top-rated`, `/products/:id`.
- `POST /products`, `PUT /products/:id`, `DELETE /products/:id` (`staffGuard`).
- `GET /inventory-ledger` (`staffGuard`).
- `POST /media/upload` (`staffGuard`), `PUT /products/:id/3d/status` (`staffGuard`).

## Coupons & Promotions
- `GET /coupons`, `POST /coupons/validate`. (**Finding:** Falls back to legacy `HOSTINGER_BACKEND_URL/coupons/validate` when unmatched locally; `evaluateCoupon()` does not yet enforce per-customer usage limits.)
- `POST /coupons`, `PUT /coupons/:code`, `DELETE /coupons/:code` (`staffGuard`).
- `GET /promotional-popup`, `PUT /promotional-popup` (`staffGuard`).

## Orders, Shipping, Invoices & Payments
- `GET /settings`, `PUT /settings` (`staffGuard`), `GET /settings/pincode/:pin`.
- `GET /orders`, `POST /orders` (`orderRateLimit`), `POST /orders/:id/cancel`, `POST /orders/:id/retry-payment`.
- `PUT /orders/:id/status` (`staffGuard`), `PUT /orders/:id/address`, `PUT /orders/:id/reschedule`, `POST /orders/:id/return`.
- `POST /orders/:id/email-logs` (`staffGuard`), `GET /orders/:id/invoice` (PDFKit GST invoice).
- `POST /orders/:id/shiprocket/create` (`staffGuard`).
- `POST /payments/refund` (`staffGuard`).
- `POST /payments/payu/initiate` (`paymentRateLimit`), `/payments/payu/webhook`, `/payments/payu/success`, `/payments/payu/failure` (SHA-512 timing-safe verification).

## Reviews, Consultations, POD, Support & CMS
- `POST /reviews`, `POST /reviews/:id/report`, `PUT /reviews/:id` (`staffGuard`), `PUT /reviews/:id/helpful`.
- `POST /consultations`, `PUT /consultations/:id/status`, `PUT /consultations/config` (`staffGuard`).
- `GET /product-on-demand` (`staffGuard`), `POST /product-on-demand`, `POST /product-on-demand/:id/quote` (`staffGuard`), `POST /product-on-demand/:id/decision`.
- `POST /support`, `POST /support/:id/reply`, `PUT /support/:id/status` (`staffGuard`).
- `POST /contact`, `PUT /contact/:id/status` (`staffGuard`).
- `POST /newsletter`, `POST /newsletter/unsubscribe`, `PATCH /newsletter/:email/unsubscribe` (`staffGuard`).
- `POST /articles`, `DELETE /articles/:id` (`staffGuard`).

## Kundali, Sales, Analytics, AI & Backup
- `POST /kundali/leads`, `GET /kundali/leads` (`staffGuard`), `GET /kundali/leads/:id/pdf` (`staffGuard`), `POST /kundali/pdf`.
- `GET/POST/PUT/DELETE /admin/sales/in-house*`, `/partners*`, `/outsourced*`, `/payouts*` (`staffGuard`).
- `POST /analytics/event`, `GET /admin/analytics` (`staffGuard`).
- `GET /admin/backup` (`ownerGuard`), `POST /admin/restore` (`ownerGuard` — **partial restore only**; restores products/coupons/settings/shipping/promoPopup).
- `POST /api/v1/gemini-chat` (`chatRateLimit`) — Server-side Gemini proxy.
- `GET /sitemap.xml` — Dynamic XML sitemap.
