# API Mapping — AstroLogical Solutions

All backend API routes are mounted under `/api/v1` via `server/routes/apiV1.ts` (plus `/api/v1/gemini-chat` via `server/routes/geminiChat.ts`).

## Health & Bootstrap
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Liveness check, DB driver & persistence mode |
| `GET` | `/api/v1/ready` | Public | Readiness check including Turso sync status |
| `GET` | `/api/v1/bootstrap` | Public (session-aware) | Initial storefront payload (categories, products, reviews, articles, settings, hero, announcements) |
| `POST` | `/api/v1/admin/hostinger-sync` | Staff | Trigger manual sync from Hostinger catalog backend |

## Authentication & Accounts
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/auth/config` | Public | Enabled auth providers metadata |
| `GET` | `/api/v1/auth/me` | Public/Auth | Current authenticated customer or admin session |
| `POST` | `/api/v1/auth/logout` | Public | Clear session cookies |
| `POST` | `/api/v1/auth/login` | Public (rate-limited) | Email/password login |
| `POST` | `/api/v1/auth/signup` | Public (rate-limited) | Customer signup |
| `POST` | `/api/v1/auth/otp/send` | Public (rate-limited) | Send mobile/email OTP challenge |
| `POST` | `/api/v1/auth/otp/verify` | Public (rate-limited) | Verify OTP challenge & sign in |
| `POST` | `/api/v1/auth/google` | Public (rate-limited) | Google sign-in token verification |
| `GET` | `/api/v1/auth/admin/status` | Public | Admin bootstrap status |
| `POST` | `/api/v1/auth/admin/bootstrap` | Public (rate-limited) | One-time owner account creation |
| `POST` | `/api/v1/auth/admin/login` | Public (rate-limited) | Admin login step 1 |
| `POST` | `/api/v1/auth/admin/verify-2fa` | Public (rate-limited) | Admin 2FA verification step 2 |

## Catalog, Categories & Media
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categories` | Public | List categories |
| `PUT` | `/api/v1/categories` | Staff | Update category configuration |
| `GET` | `/api/v1/products` | Public | List published products (supports filters) |
| `GET` | `/api/v1/products/best-sellers` | Public | Products flagged `isBestSeller` |
| `GET` | `/api/v1/products/featured` | Public | Featured products |
| `GET` | `/api/v1/products/top-rated` | Public | Top-rated products from approved reviews |
| `GET` | `/api/v1/products/:id` | Public | Single product detail |
| `POST` | `/api/v1/products` | Staff | Create product |
| `PUT` | `/api/v1/products/:id` | Staff | Update product |
| `DELETE` | `/api/v1/products/:id` | Staff | Delete product |
| `GET` | `/api/v1/inventory-ledger` | Staff | Inventory movement history |
| `POST` | `/api/v1/media/upload` | Staff | Upload product/editorial media |
| `POST` | `/api/v1/products/:id/3d/generate` | Staff | Generate/attach 3D preview metadata |
| `PUT` | `/api/v1/products/:id/3d/status` | Staff | Approve/reject 3D model status |

## Orders, Payments, Shipping & Invoices
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/orders` | Session/Guest Key | List customer or admin orders |
| `POST` | `/api/v1/orders` | Public (rate-limited) | Place order |
| `POST` | `/api/v1/orders/:id/cancel` | Owner/Staff | Cancel order |
| `POST` | `/api/v1/orders/:id/retry-payment` | Owner | Retry pending payment |
| `PUT` | `/api/v1/orders/:id/status` | Staff | Update order fulfillment status |
| `PUT` | `/api/v1/orders/:id/address` | Owner/Staff | Update shipping address |
| `PUT` | `/api/v1/orders/:id/reschedule` | Owner/Staff | Reschedule delivery |
| `POST` | `/api/v1/orders/:id/return` | Owner/Staff | Submit return request |
| `POST` | `/api/v1/orders/:id/email-logs` | Staff | Record order notification log |
| `GET` | `/api/v1/orders/:id/invoice` | Owner/Staff | Stream GST tax invoice PDF |
| `POST` | `/api/v1/payments/payu/initiate` | Public (rate-limited) | Initiate PayU checkout |
| `POST` | `/api/v1/payments/payu/webhook` | Provider | PayU webhook callback |
| `POST` | `/api/v1/payments/payu/success` | Provider | PayU success callback |
| `POST` | `/api/v1/payments/payu/failure` | Provider | PayU failure callback |
| `POST` | `/api/v1/payments/razorpay/initiate` | Public (rate-limited) | Initiate Razorpay order |
| `POST` | `/api/v1/payments/razorpay/webhook` | Provider | Razorpay webhook callback |
| `POST` | `/api/v1/payments/refund` | Staff | Issue refund record |
| `POST` | `/api/v1/orders/:id/shiprocket/create` | Staff | Create Shiprocket shipment |
| `GET` | `/api/v1/settings/pincode/:pin` | Public | Verify delivery PIN serviceability |

## Promotions, Settings & Storefront CMS
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/coupons` | Public/Staff | List active coupons |
| `POST` | `/api/v1/coupons/validate` | Public | Validate coupon against cart |
| `POST`/`PUT`/`DELETE` | `/api/v1/coupons` / `/:code` | Staff | Manage coupons |
| `GET`/`PUT` | `/api/v1/promotional-popup` | Public / Staff | Fetch or update promo modal |
| `GET`/`PUT` | `/api/v1/settings` | Public / Staff | Fetch or update store settings |
| `POST`/`DELETE` | `/api/v1/articles` / `/:id` | Staff | Manage journal articles |

## Reviews, Consultations, Support & Inquiries
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/reviews` | Public (rate-limited) | Submit product review |
| `POST` | `/api/v1/reviews/:id/report` | Public (rate-limited) | Flag review |
| `PUT` | `/api/v1/reviews/:id` | Staff | Moderate review status/reply |
| `PUT` | `/api/v1/reviews/:id/helpful` | Public (rate-limited) | Increment helpful count |
| `POST` | `/api/v1/consultations` | Public (rate-limited) | Create consultation booking/enquiry |
| `PUT` | `/api/v1/consultations/:id/status` | Staff | Update booking status |
| `PUT` | `/api/v1/consultations/config` | Staff | Update services/slots/consultants |
| `GET`/`POST` | `/api/v1/product-on-demand` | Staff / Public | List or submit custom product request |
| `POST` | `/api/v1/product-on-demand/:id/quote` | Staff | Quote custom request |
| `POST` | `/api/v1/product-on-demand/:id/decision` | Owner/Staff | Accept/decline quote |
| `POST` | `/api/v1/support` | Public (rate-limited) | Create support ticket |
| `POST` | `/api/v1/support/:id/reply` | Owner/Staff | Reply to ticket |
| `PUT` | `/api/v1/support/:id/status` | Staff | Update ticket status |
| `POST` | `/api/v1/contact` | Public (rate-limited) | Submit contact form |
| `PUT` | `/api/v1/contact/:id/status` | Staff | Update contact submission status |
| `POST` | `/api/v1/newsletter` | Public (rate-limited) | Subscribe to newsletter |
| `PATCH` | `/api/v1/newsletter/:email/unsubscribe` | Staff | Unsubscribe email |

## Admin Analytics, Backup, Sales & AI Guide
| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/analytics` | Staff | Store revenue, orders, and catalog analytics |
| `PUT` | `/api/v1/users/:id/role` | Owner | Update staff/user role |
| `GET`/`POST` | `/api/v1/admin/backup` / `/restore` | Owner | Export/restore JSON snapshot |
| `GET`/`POST`/`PUT`/`DELETE` | `/api/v1/admin/sales/*` | Staff | In-house, partner, and outsourced sales tracking |
| `POST` | `/api/v1/gemini-chat` | Public | AstroBot shopping and guidance assistant (requires `GEMINI_API_KEY`) |
