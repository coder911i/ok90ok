# Astro Logical™ Solutions — Production Credentials Checklist

Every environment variable below matches the exact name read by the application code (`server.ts`, `server/db.ts`, `server/routes/apiV1.ts`, `server/utils/*.ts`, `server/services/hostingerBridge.ts`). Copy `.env.example` to `.env` or add these in your hosting dashboard's **Secrets / Environment Variables**. **Never commit real secrets to Git.**

---

## 1. Mandatory for Production Launch

| Env Variable | Purpose | Where to Obtain | Environments |
|---|---|---|---|
| `NODE_ENV` | Set to `production` to serve built `dist/` and enable HSTS | Hosting config | Staging, Production |
| `PORT` | HTTP listen port (`3000` default) | Hosting config | All |
| `FRONTEND_URL` | Comma-separated allowed CORS origins (e.g. `https://astrologicalsolutions.in,https://www.astrologicalsolutions.in`) | Your live domain(s) | Staging, Production |
| `SQLITE_DB_PATH` | Persistent path for SQLite database (e.g. `/var/data/store.db`) | Hosting persistent volume | Staging, Production |
| `UPLOADS_DIR` | Persistent writable folder for admin media uploads | Hosting persistent volume | Staging, Production |
| `JWT_SECRET` | Random signing secret (≥32 chars, e.g. `openssl rand -base64 48`) | Generate locally | Staging, Production |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) | Internal policy | All |
| `ADMIN_EMAIL` | Primary Studio Owner email | Your business email | All |
| `ADMIN_PASSCODE` | Strong Owner login passcode (overrides first-run setup) | Generate securely | Staging, Production |

---

## 2. Payments (Configure at least ONE for live online checkout)

### PayU India
- **Where to obtain:** PayU Merchant Dashboard → Settings → Keys & Salt.
- **Variables:**
  - `PAYU_MODE` (`test` for staging, `production` for live)
  - `PAYU_MERCHANT_KEY`
  - `PAYU_MERCHANT_SALT`
  - `PAYU_SURL` (`https://<your-domain>/api/v1/payments/payu/success`)
  - `PAYU_FURL` (`https://<your-domain>/api/v1/payments/payu/failure`)
- **Webhook/Callback Setup:** Register `https://<your-domain>/api/v1/payments/payu/webhook` in PayU Dashboard.
- **Safe Test:** Use `PAYU_MODE=test` with PayU test cards before switching to `production`.

### Razorpay (Optional Alternative)
- **Where to obtain:** Razorpay Dashboard → Account & Settings → API Keys & Webhooks.
- **Variables:**
  - `RAZORPAY_KEY_ID`
  - `RAZORPAY_KEY_SECRET`
  - `RAZORPAY_WEBHOOK_SECRET`
- **Webhook Setup:** Add `https://<your-domain>/api/v1/payments/razorpay/webhook` for `payment.captured`, `order.paid`, and `payment.failed`.

---

## 3. Shipping & Logistics (Shiprocket)
- **Where to obtain:** Shiprocket Panel → Settings → API → Create API User.
- **Variables:**
  - `SHIPROCKET_DRIVER` (`live` once configured)
  - `SHIPROCKET_EMAIL`
  - `SHIPROCKET_PASSWORD`
  - `SHIPROCKET_PICKUP_LOCATION` (exact nickname configured in Shiprocket)
  - `SHIPROCKET_PICKUP_POSTCODE` (6-digit pickup PIN code)
  - `SHIPROCKET_DEFAULT_WEIGHT_KG` (default `0.5`)
- **Safe Test:** Query `GET /api/v1/settings/pincode/110001` and confirm live courier rates (rounded up to nearest ₹10).

---

## 4. SMS / OTP (MSG91 — Optional unless `PHONE_OTP_REQUIRED=true`)
- **Where to obtain:** MSG91 Dashboard → API Keys & DLT Template Approval.
- **Variables:**
  - `PHONE_OTP_REQUIRED` (`true` to enforce OTP before checkout)
  - `SMS_DRIVER` (`msg91`)
  - `MSG91_AUTH_KEY`
  - `MSG91_TEMPLATE_ID` (DLT-approved OTP template ID)

---

## 5. WhatsApp Business Cloud API (Optional)
- **Where to obtain:** Meta for Developers → WhatsApp Business App → API Setup.
- **Variables:**
  - `MESSAGING_DRIVER` (`whatsapp_cloud`)
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_ACCESS_TOKEN` (permanent System User token)

---

## 6. Email / SMTP (Optional — recommended for Admin 2FA & order alerts)
- **Where to obtain:** Hostinger Mail / Google Workspace / transactional SMTP provider (verify SPF, DKIM, DMARC DNS records).
- **Variables:**
  - `SMTP_HOST`
  - `SMTP_USER`
  - `SMTP_PASS`

---

## 7. Google Sign-In & Reviews (Optional)
- **Where to obtain:** Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID (Web) and Google Business Profile → "Ask for reviews" link.
- **Variables:**
  - `GOOGLE_CLIENT_ID` (add your production domain to Authorized JavaScript Origins)
  - `GOOGLE_BUSINESS_REVIEW_URL`

---

## 8. GST Invoice Seller Details (Recommended before live orders)
- **Variables:**
  - `INVOICE_SELLER_LEGAL_NAME` (registered legal entity name)
  - `INVOICE_SELLER_ADDRESS` (full registered dispatch address)
  - `INVOICE_SELLER_GSTIN` (leave blank if unregistered — invoices cleanly omit GSTIN when empty)

---

## 9. Hostinger Bridge & Optional Image-to-3D
- `HOSTINGER_BACKEND_URL` — existing upstream URL (`https://astrologicalsolutions.astrologicalsolutions.in`) used for syncing catalog products/articles and proxying `/uploads/*`.
- `IMAGE_TO_3D_PROVIDER` (optional label)
- `IMAGE_TO_3D_ENDPOINT` (optional public HTTPS URL)
- `IMAGE_TO_3D_API_KEY` (optional provider bearer key)

---

## 10. Safe Pre-Launch Verification Steps
1. Hit `GET /api/v1/health` and confirm `status: "ok"` and your expected `integrations` booleans are `true`.
2. Hit `GET /api/v1/ready` and confirm `ready: true`, `database: true`, `uploadsWritable: true`.
3. Run `npm test && npm run lint && npm run build` cleanly with zero errors.
4. Perform one ₹1 test order in payment sandbox mode, verify webhook marks it `Paid`, download its GST PDF invoice, and verify Shiprocket PIN check.
5. Configure daily automated backups of `SQLITE_DB_PATH` and `UPLOADS_DIR`.
