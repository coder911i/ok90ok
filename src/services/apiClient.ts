import {
  Address,
  CartItem,
  CategoryConfig,
  ConsultantProfile,
  ConsultationBooking,
  ConsultationService,
  ContactSubmission,
  CustomerRecord,
  JournalArticle,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  PaymentMethod,
  PinServiceabilityResult,
  Product,
  ProductOnDemandRequest,
  PromoCoupon,
  PromotionalPopupConfig,
  ReturnReplacementRequest,
  ReviewModerationItem,
  ShippingRule,
  SupportTicket,
  InventoryLedgerEntry,
  HeroConfig,
  ScheduledBanner,
  AnnouncementItem,
  WhyChooseUsPoint,
  WhatsAppConfig,
  FaqItem,
  Ga4AnalyticsSummary,
  SeoConfigEntry,
  StudioSettings,
  AuditLogEntry,
  PaymentLogEntry,
  RefundRecord,
  InHouseSale,
  SalesPartner,
  OutsourcedSale,
  PartnerPayout,
  KundaliLead,
  Product3DAsset,
} from '../types/store';

const API_BASE = ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
const V1_PREFIX = `${API_BASE}/api/v1`;

// Keep active auth JWT solely in memory (server also sets HttpOnly als_token cookie)
let inMemoryAuthToken: string | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export function getInMemoryAuthToken(): string | null {
  return inMemoryAuthToken;
}

/**
 * Mandatory Shiprocket upward ₹10 fare rounding rule:
 * e.g. 75 -> 80, 92 -> 100, 95 -> 100, 101 -> 110, 120 -> 120.
 */
export function roundShippingFareUpTo10(rawFare: number): number {
  if (!Number.isFinite(rawFare) || rawFare <= 0) return 0;
  const normalized = Math.round(rawFare * 100) / 100;
  return Math.ceil(normalized / 10) * 10;
}

// Local synchronous fallback zone map when awaiting async PIN check
const PIN_ZONE_MAP: Record<string, { city: string; state: string; stateCode: string; days: number; zone: 'North' | 'West' | 'South' | 'East' | 'Remote' }> = {
  '11': { city: 'New Delhi', state: 'Delhi', stateCode: 'DL', days: 3, zone: 'North' },
  '12': { city: 'Gurugram', state: 'Haryana', stateCode: 'HR', days: 3, zone: 'North' },
  '13': { city: 'Chandigarh', state: 'Punjab & Haryana', stateCode: 'PB', days: 3, zone: 'North' },
  '14': { city: 'Ludhiana', state: 'Punjab', stateCode: 'PB', days: 3, zone: 'North' },
  '20': { city: 'Noida', state: 'Uttar Pradesh', stateCode: 'UP', days: 2, zone: 'North' },
  '22': { city: 'Lucknow', state: 'Uttar Pradesh', stateCode: 'UP', days: 3, zone: 'North' },
  '24': { city: 'Dehradun', state: 'Uttarakhand', stateCode: 'UK', days: 3, zone: 'North' },
  '25': { city: 'Muzaffarnagar', state: 'Uttar Pradesh', stateCode: 'UP', days: 2, zone: 'North' },
  '30': { city: 'Jaipur', state: 'Rajasthan', stateCode: 'RJ', days: 3, zone: 'North' },
  '38': { city: 'Ahmedabad', state: 'Gujarat', stateCode: 'GJ', days: 4, zone: 'West' },
  '40': { city: 'Mumbai', state: 'Maharashtra', stateCode: 'MH', days: 4, zone: 'West' },
  '41': { city: 'Pune', state: 'Maharashtra', stateCode: 'MH', days: 4, zone: 'West' },
  '44': { city: 'Nagpur', state: 'Maharashtra', stateCode: 'MH', days: 4, zone: 'West' },
  '45': { city: 'Indore', state: 'Madhya Pradesh', stateCode: 'MP', days: 4, zone: 'West' },
  '50': { city: 'Hyderabad', state: 'Telangana', stateCode: 'TS', days: 4, zone: 'South' },
  '56': { city: 'Bengaluru', state: 'Karnataka', stateCode: 'KA', days: 4, zone: 'South' },
  '60': { city: 'Chennai', state: 'Tamil Nadu', stateCode: 'TN', days: 5, zone: 'South' },
  '68': { city: 'Kochi', state: 'Kerala', stateCode: 'KL', days: 5, zone: 'South' },
  '70': { city: 'Kolkata', state: 'West Bengal', stateCode: 'WB', days: 4, zone: 'East' },
  '75': { city: 'Bhubaneswar', state: 'Odisha', stateCode: 'OD', days: 5, zone: 'East' },
  '78': { city: 'Guwahati', state: 'Assam', stateCode: 'AS', days: 6, zone: 'Remote' },
  '80': { city: 'Patna', state: 'Bihar', stateCode: 'BR', days: 4, zone: 'East' },
};

const BLOCKED_PIN_PREFIXES = ['00', '99'];

export function checkPinServiceability(
  pincode: string,
  orderValue: number,
  shippingRules: ShippingRule
): PinServiceabilityResult {
  const clean = pincode.replace(/\D/g, '').slice(0, 6);
  if (clean.length !== 6) {
    return {
      pincode: clean,
      serviceable: false,
      city: '',
      state: '',
      stateCode: '',
      estimatedDays: 0,
      estimatedDateLabel: '',
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: 'zone_rule',
      codAvailable: false,
      codFee: 0,
      courierName: 'Shiprocket Priority',
      dispatchSla: 'Enter a valid 6-digit Indian PIN code',
      message: 'Please enter a valid 6-digit Indian PIN code to check delivery & COD.',
    };
  }

  const prefix = clean.slice(0, 2);
  if (BLOCKED_PIN_PREFIXES.includes(prefix) || clean.startsWith('0')) {
    return {
      pincode: clean,
      serviceable: false,
      city: '',
      state: '',
      stateCode: '',
      estimatedDays: 0,
      estimatedDateLabel: '',
      originalFare: 0,
      roundedFare: 0,
      shippingFee: 0,
      roundingSource: 'zone_rule',
      codAvailable: false,
      codFee: 0,
      courierName: 'Shiprocket',
      dispatchSla: 'Unavailable',
      message: `PIN ${clean} is currently non-serviceable for insured vault delivery. Please contact WhatsApp support for custom dispatch.`,
    };
  }

  const zoneInfo = PIN_ZONE_MAP[prefix] ?? {
    city: `PIN ${clean} Region`,
    state: Number(clean[0]) <= 3 ? 'North India' : Number(clean[0]) <= 6 ? 'West / South India' : 'East India',
    stateCode: 'IN',
    days: Number(clean[0]) >= 7 ? 5 : 4,
    zone: Number(clean[0]) >= 7 ? ('East' as const) : ('West' as const),
  };

  const eta = new Date(Date.now() + (zoneInfo.days + 1) * 86400000);
  const etaLabel = eta.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const qualifiesFree = orderValue > 0 && orderValue >= shippingRules.freeShippingThreshold;
  const originalFare =
    zoneInfo.zone === 'North'
      ? shippingRules.northZoneRate
      : zoneInfo.zone === 'Remote'
      ? shippingRules.remoteZoneRate
      : shippingRules.restOfIndiaRate;
  const roundedFare = roundShippingFareUpTo10(originalFare);
  const shippingFee = qualifiesFree ? 0 : roundedFare;
  const codAvailable = (orderValue === 0 || orderValue <= shippingRules.codMaxOrderValue) && zoneInfo.zone !== 'Remote';

  return {
    pincode: clean,
    serviceable: true,
    city: zoneInfo.city,
    state: zoneInfo.state,
    stateCode: zoneInfo.stateCode,
    estimatedDays: zoneInfo.days,
    estimatedDateLabel: etaLabel,
    originalFare,
    roundedFare,
    shippingFee,
    roundingSource: 'zone_rule',
    codAvailable,
    codFee: codAvailable ? shippingRules.codCharge : 0,
    courierName: orderValue >= 10000 ? 'BlueDart Air (Shiprocket Insured)' : 'Delhivery Express (Shiprocket)',
    dispatchSla: 'Dispatched from Muzaffarnagar HQ within 24–48 hrs after quality check',
    message: qualifiesFree
      ? `Free insured shipping unlocked to ${zoneInfo.city}, ${zoneInfo.state}. Est. delivery by ${etaLabel}.`
      : `Serviceable to ${zoneInfo.city}, ${zoneInfo.state} · Shipping ₹${roundedFare} · Est. delivery by ${etaLabel}`,
  };
}

export function calculateGstBreakdown(taxableAmount: number, customerStateCode: string, taxPercent = 3) {
  const cleanCode = customerStateCode.trim().toUpperCase();
  const isIntraState = cleanCode === 'UP' || cleanCode === '09' || cleanCode.includes('UTTAR PRADESH');
  const taxRate = taxPercent / 100;
  const baseValue = Math.round(taxableAmount / (1 + taxRate));
  const totalTax = taxableAmount - baseValue;
  return {
    isIntraState,
    baseValue,
    totalTax,
    cgst: isIntraState ? Math.floor(totalTax / 2) : 0,
    sgst: isIntraState ? totalTax - Math.floor(totalTax / 2) : 0,
    igst: isIntraState ? 0 : totalTax,
    taxPercent,
  };
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  message?: string;
  duplicate?: boolean;
  raw?: unknown;
}

async function requestApi<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (inMemoryAuthToken) {
      headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
    }
    const res = await fetch(`${V1_PREFIX}${path}`, {
      credentials: 'include',
      ...init,
      headers,
    });
    const contentType = res.headers.get('content-type') || '';
    const json = contentType.includes('application/json') ? ((await res.json()) as Record<string, unknown>) : null;
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: (json?.message as string) || `Request failed (${res.status})`,
        raw: json,
      };
    }
    return {
      ok: true,
      status: res.status,
      data: (json && 'data' in json ? json.data : json) as T,
      duplicate: Boolean(json?.duplicate),
      raw: json,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Network connection error',
    };
  }
}

export interface BootstrapPayload {
  products: Product[];
  categories: CategoryConfig[];
  hero: HeroConfig;
  banners: ScheduledBanner[];
  announcements: AnnouncementItem[];
  whyChooseUs: WhyChooseUsPoint[];
  whatsapp: WhatsAppConfig;
  faqs: FaqItem[];
  shippingRules: ShippingRule;
  seoConfigs: SeoConfigEntry[];
  settings: StudioSettings;
  promoPopup: PromotionalPopupConfig;
  coupons: PromoCoupon[];
  orders: Order[];
  paymentLog: PaymentLogEntry[];
  refunds: RefundRecord[];
  customers: CustomerRecord[];
  reviews: ReviewModerationItem[];
  consultationServices: ConsultationService[];
  consultants: ConsultantProfile[];
  blockedDates: string[];
  consultations: ConsultationBooking[];
  podRequests: ProductOnDemandRequest[];
  tickets: SupportTicket[];
  contacts: ContactSubmission[];
  newsletter: NewsletterSubscriber[];
  articles: JournalArticle[];
  auditLog: AuditLogEntry[];
  inventoryLedger: InventoryLedgerEntry[];
  bestSellerMode?: 'auto' | 'manual';
  inHouseSales?: InHouseSale[];
  salesPartners?: SalesPartner[];
  outsourcedSales?: OutsourcedSale[];
  partnerPayouts?: PartnerPayout[];
  integrations: {
    payuConfigured: boolean;
    shiprocketConfigured: boolean;
    smsConfigured: boolean;
    whatsappConfigured: boolean;
    googleOAuthConfigured: boolean;
    ga4Configured?: boolean;
    smtpConfigured: boolean;
    googleBusinessReviewConfigured?: boolean;
  };
  session: {
    role: 'CUSTOMER' | 'SUPPORT' | 'ADMIN';
    name?: string;
    email?: string;
    phone?: string;
  } | null;
}

export interface AdminAnalyticsPayload {
  range: string;
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  revenueTrend: Array<{ label: string; revenue: number; orders: number }>;
  topProducts: Array<{ productId: string; name: string; units: number; revenue: number }>;
  lowStockProductsCount: number;
  paymentSummary: { prepaidRevenue: number; codRevenue: number };
  shippingSummary: { totalShippingCollected: number; freeShippingOrders: number; shippedCount: number };
  ga4?: Ga4AnalyticsSummary;
}

export const apiClient = {
  // Health & Bootstrap
  fetchHealth: () => requestApi<{ status: string; database: string; productsCount: number; integrations: BootstrapPayload['integrations'] }>('/health'),
  fetchBootstrap: () => requestApi<BootstrapPayload>('/bootstrap'),

  // Auth & OTP & Admin 2FA
  getAuthConfig: () =>
    requestApi<{
      phoneOtpRequired: boolean;
      googleClientId: string;
      ga4MeasurementId?: string;
    }>('/auth/config'),
  sendOtp: (payload: { phone?: string; email?: string }) =>
    requestApi<{ challengeId: string; target: string; delivery: 'smtp' | 'whatsapp' | 'msg91' | 'preview'; expiresInSeconds: number; devOtp?: string }>(
      '/auth/otp/send',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  verifyOtp: (payload: { challengeId?: string; target?: string; otp: string; fullName?: string; email?: string }) =>
    requestApi<{ token: string; verified: boolean; phone: string; email: string; fullName: string }>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  googleSignIn: (payload: { idToken?: string; email?: string; name?: string }) =>
    requestApi<{ token: string; email: string; fullName: string; firstSignInDiscountEligible: boolean }>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginCustomer: (payload: { email: string; password: string }) =>
    requestApi<{ token: string; hostingerToken?: string; email: string; fullName: string; phone?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  signupCustomer: (payload: { name: string; email: string; password: string; phone?: string }) =>
    requestApi<{ token: string; hostingerToken?: string; email: string; fullName: string; phone?: string }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  syncHostinger: () =>
    requestApi<{ url: string; reachable: boolean; syncedProducts: number; syncedBlogs: number; lastSyncAt: string | null }>(
      '/admin/hostinger-sync',
      { method: 'POST' }
    ),
  getMe: () => requestApi<{ role: string; name?: string; email?: string; phone?: string }>('/auth/me'),
  logout: () => requestApi<void>('/auth/logout', { method: 'POST' }),

  // Admin Login / Bootstrap / 2FA
  getAdminAuthStatus: () => requestApi<{ bootstrapRequired: boolean; envPasscodeConfigured: boolean }>('/auth/admin/status'),
  bootstrapAdmin: (payload: { email: string; passcode: string; role: 'Owner' | 'Support Staff' }) =>
    requestApi<{ token: string; role: 'Owner' | 'Support Staff'; email: string }>('/auth/admin/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginAdminCredentials: (payload: { email: string; password: string; requestedRole?: 'Owner' | 'Support Staff' }) =>
    requestApi<{ challengeId: string; role: 'Owner' | 'Support Staff'; dev2faCode?: string }>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyAdmin2fa: (payload: { challengeId: string; code: string }) =>
    requestApi<{ token: string; role: 'Owner' | 'Support Staff'; email: string }>('/auth/admin/verify-2fa', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Products, Categories, Inventory & Media Upload
  fetchCategories: () => requestApi<CategoryConfig[]>('/categories'),
  saveCategories: (categories: CategoryConfig[]) =>
    requestApi<CategoryConfig[]>('/categories', { method: 'PUT', body: JSON.stringify(categories) }),
  fetchProducts: (query?: string) => requestApi<Product[]>(`/products${query ? `?${query}` : ''}`),
  createProduct: (product: Product) => requestApi<Product>('/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id: string, product: Product) =>
    requestApi<Product>(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(product) }),
  deleteProduct: (id: string) => requestApi<void>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  fetchInventoryLedger: () => requestApi<InventoryLedgerEntry[]>('/inventory-ledger'),
  uploadStudioMedia: (filename: string, dataUrl: string) =>
    requestApi<{ url: string; mime: string; filename: string }>('/media/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, dataUrl }),
    }),
  updateProduct3DStatus: (productId: string, payload: Partial<Product3DAsset>) =>
    requestApi<Product3DAsset>(`/products/${encodeURIComponent(productId)}/3d/status`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Coupons & Admin-Controlled Promotional Coupon Pop-up
  fetchCoupons: () => requestApi<PromoCoupon[]>('/coupons'),
  validateCoupon: (payload: { code: string; items?: CartItem[]; subtotal: number; customerPhone?: string; customerEmail?: string }) =>
    requestApi<{ valid: boolean; coupon?: PromoCoupon; discount: number; freeShipping: boolean; message: string }>('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveCoupon: (coupon: PromoCoupon) => requestApi<PromoCoupon>('/coupons', { method: 'POST', body: JSON.stringify(coupon) }),
  updateCoupon: (code: string, coupon: PromoCoupon) =>
    requestApi<PromoCoupon>(`/coupons/${encodeURIComponent(code)}`, { method: 'PUT', body: JSON.stringify(coupon) }),
  deleteCoupon: (code: string) => requestApi<void>(`/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' }),

  getPromotionalPopup: (admin = false) =>
    requestApi<PromotionalPopupConfig>(`/promotional-popup${admin ? '?admin=1' : ''}`),
  savePromotionalPopup: (cfg: PromotionalPopupConfig) =>
    requestApi<PromotionalPopupConfig>('/promotional-popup', { method: 'PUT', body: JSON.stringify(cfg) }),

  // Settings & PIN Serviceability
  saveSettings: (payload: Record<string, unknown>) =>
    requestApi<void>('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  checkPincode: (pin: string, orderValue = 0, cod = false) =>
    requestApi<PinServiceabilityResult>(
      `/settings/pincode/${encodeURIComponent(pin)}?orderValue=${encodeURIComponent(String(orderValue))}&cod=${cod ? '1' : '0'}`
    ),

  // Orders, Checkout, GST Invoice PDF, PayU & Shiprocket
  fetchOrders: () => requestApi<Order[]>('/orders'),
  createOrder: (payload: {
    idempotencyKey?: string;
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    address: Address;
    items: CartItem[];
    couponCode?: string;
    applyFirstSignInDiscount?: boolean;
    paymentMethod: PaymentMethod;
    simulatePaymentFailure?: boolean;
    linkedPodId?: string;
  }) => requestApi<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  cancelOrder: (orderId: string, reason: string, orderKey?: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify({ reason }),
    }),
  retryPayment: (orderId: string, method: PaymentMethod, orderKey?: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/retry-payment`, {
      method: 'POST',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify({ method }),
    }),
  updateOrderStatus: (orderId: string, payload: { status?: OrderStatus; courierName?: string; awb?: string; fulfillmentNotes?: string }) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/status`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateOrderAddress: (orderId: string, addr: Address, orderKey?: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/address`, {
      method: 'PUT',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify(addr),
    }),
  rescheduleOrderDelivery: (orderId: string, dateLabel: string, orderKey?: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/reschedule`, {
      method: 'PUT',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify({ dateLabel }),
    }),
  submitOrderReturn: (orderId: string, req: Partial<ReturnReplacementRequest>, orderKey?: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/return`, {
      method: 'POST',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify(req),
    }),
  addOrderEmailLog: (orderId: string, channel: 'Email' | 'WhatsApp' | 'SMS', subject: string) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/email-logs`, { method: 'POST', body: JSON.stringify({ channel, subject }) }),
  createShiprocketShipment: (orderId: string, payload?: { manualAwb?: string; courierName?: string }) =>
    requestApi<Order>(`/orders/${encodeURIComponent(orderId)}/shiprocket/create`, { method: 'POST', body: JSON.stringify(payload || {}) }),
  initiatePayU: (
    payload: { orderId: string; amount: number; productinfo: string; firstname: string; email: string; phone: string },
    orderKey?: string
  ) =>
    requestApi<{ configured: boolean; message?: string; action?: string; params?: Record<string, string> }>('/payments/payu/initiate', {
      method: 'POST',
      headers: orderKey ? { 'x-order-key': orderKey } : undefined,
      body: JSON.stringify(payload),
    }),
  getOrderInvoiceUrl: (orderId: string, orderKey?: string) =>
    `${V1_PREFIX}/orders/${encodeURIComponent(orderId)}/invoice${orderKey ? `?orderKey=${encodeURIComponent(orderKey)}` : ''}`,
  downloadOrderInvoicePdf: async (orderId: string, orderKey?: string): Promise<{ ok: boolean; message?: string }> => {
    try {
      const headers: Record<string, string> = {};
      if (inMemoryAuthToken) headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
      if (orderKey) headers['x-order-key'] = orderKey;
      const resp = await fetch(`${V1_PREFIX}/orders/${encodeURIComponent(orderId)}/invoice`, {
        credentials: 'include',
        headers,
      });
      if (!resp.ok) {
        return { ok: false, message: 'Unable to generate PDF invoice for this order.' };
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeFile = orderId.replace(/[^a-zA-Z0-9_-]/g, '');
      a.href = url;
      a.download = `Tax-Invoice-${safeFile}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : 'PDF download failed.' };
    }
  },

  processRefund: (orderId: string, amount: number, type: 'Full' | 'Partial') =>
    requestApi<{ refundId: string; paymentStatus: Order['paymentStatus'] }>('/payments/refund', {
      method: 'POST',
      body: JSON.stringify({ orderId, amount, type }),
    }),

  // Reviews, Consultations, PoD & Support
  submitReview: (rev: Partial<ReviewModerationItem>) =>
    requestApi<ReviewModerationItem>('/reviews', { method: 'POST', body: JSON.stringify(rev) }),
  moderateReview: (id: string, payload: Partial<ReviewModerationItem>) =>
    requestApi<ReviewModerationItem>(`/reviews/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  voteReviewHelpful: (id: string) =>
    requestApi<ReviewModerationItem>(`/reviews/${encodeURIComponent(id)}/helpful`, { method: 'PUT' }),
  reportReview: (id: string, reason: string) =>
    requestApi<ReviewModerationItem>(`/reviews/${encodeURIComponent(id)}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  createConsultation: (payload: Omit<ConsultationBooking, 'id' | 'createdAt' | 'status'>) =>
    requestApi<ConsultationBooking>('/consultations', { method: 'POST', body: JSON.stringify(payload) }),
  updateConsultationStatus: (id: string, payload: Partial<ConsultationBooking>) =>
    requestApi<ConsultationBooking>(`/consultations/${encodeURIComponent(id)}/status`, { method: 'PUT', body: JSON.stringify(payload) }),
  saveConsultationConfig: (payload: { services?: ConsultationService[]; consultants?: ConsultantProfile[]; blockedDates?: string[] }) =>
    requestApi<void>('/consultations/config', { method: 'PUT', body: JSON.stringify(payload) }),

  createProductOnDemand: (payload: Omit<ProductOnDemandRequest, 'id' | 'createdAt' | 'status'>) =>
    requestApi<ProductOnDemandRequest>('/product-on-demand', { method: 'POST', body: JSON.stringify(payload) }),
  quoteProductOnDemand: (id: string, payload: { price: number; timeline: string; status: ProductOnDemandRequest['status']; notes?: string }) =>
    requestApi<ProductOnDemandRequest>(`/product-on-demand/${encodeURIComponent(id)}/quote`, { method: 'POST', body: JSON.stringify(payload) }),
  decidePodQuote: (id: string, payload: { decision: 'accepted' | 'declined'; reason?: string; address?: Address; paymentMethod?: PaymentMethod }) =>
    requestApi<{ pod: ProductOnDemandRequest; order: Order | null }>(`/product-on-demand/${encodeURIComponent(id)}/decision`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createSupportTicket: (payload: { name: string; email: string; orderId?: string; message: string }) =>
    requestApi<SupportTicket>('/support', { method: 'POST', body: JSON.stringify(payload) }),
  replySupportTicket: (id: string, message: string, sender: 'Customer' | 'Studio Support') =>
    requestApi<SupportTicket>(`/support/${encodeURIComponent(id)}/reply`, { method: 'POST', body: JSON.stringify({ message, sender }) }),
  updateSupportTicketStatus: (id: string, ticketStatus: SupportTicket['ticketStatus']) =>
    requestApi<SupportTicket>(`/support/${encodeURIComponent(id)}/status`, { method: 'PUT', body: JSON.stringify({ ticketStatus }) }),

  submitContactForm: (payload: Omit<ContactSubmission, 'id' | 'submittedAt' | 'status'>) =>
    requestApi<ContactSubmission>('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  updateContactStatus: (id: string, status: ContactSubmission['status']) =>
    requestApi<ContactSubmission>(`/contact/${encodeURIComponent(id)}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  subscribeNewsletter: (payload: { email: string; topics: string[]; consentAccepted: boolean }) =>
    requestApi<NewsletterSubscriber>('/newsletter', { method: 'POST', body: JSON.stringify(payload) }),
  unsubscribeNewsletter: (email: string) =>
    requestApi<NewsletterSubscriber>('/newsletter/unsubscribe', { method: 'POST', body: JSON.stringify({ email }) }),

  publishArticle: (article: JournalArticle) =>
    requestApi<JournalArticle>('/articles', { method: 'POST', body: JSON.stringify(article) }),
  deleteArticle: (id: string) =>
    requestApi<void>(`/articles/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Sales Management (In-house & Outsourced Partner Sales)
  fetchInHouseSales: () => requestApi<InHouseSale[]>('/admin/sales/in-house'),
  saveInHouseSale: (sale: Partial<InHouseSale> & { deductStock?: boolean }) =>
    requestApi<InHouseSale>('/admin/sales/in-house', { method: 'POST', body: JSON.stringify(sale) }),
  deleteInHouseSale: (id: string) =>
    requestApi<void>(`/admin/sales/in-house/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  fetchSalesPartners: () => requestApi<SalesPartner[]>('/admin/sales/partners'),
  saveSalesPartner: (partner: Partial<SalesPartner>) =>
    requestApi<SalesPartner>('/admin/sales/partners', { method: 'POST', body: JSON.stringify(partner) }),
  deleteSalesPartner: (id: string) =>
    requestApi<void>(`/admin/sales/partners/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  fetchOutsourcedSales: () => requestApi<OutsourcedSale[]>('/admin/sales/outsourced'),
  saveOutsourcedSale: (sale: Partial<OutsourcedSale>) =>
    requestApi<OutsourcedSale>('/admin/sales/outsourced', { method: 'POST', body: JSON.stringify(sale) }),
  updateOutsourcedSale: (id: string, sale: Partial<OutsourcedSale>) =>
    requestApi<OutsourcedSale>(`/admin/sales/outsourced/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(sale) }),
  deleteOutsourcedSale: (id: string) =>
    requestApi<void>(`/admin/sales/outsourced/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  fetchPartnerPayouts: () => requestApi<PartnerPayout[]>('/admin/sales/payouts'),
  createPartnerPayout: (payload: {
    partnerId: string;
    saleIds: string[];
    amount: number;
    method: PartnerPayout['method'];
    referenceNo: string;
    notes?: string;
  }) =>
    requestApi<PartnerPayout>('/admin/sales/payouts', { method: 'POST', body: JSON.stringify(payload) }),

  updateUserRole: (id: string, role: CustomerRecord['role']) =>
    requestApi<CustomerRecord>(`/users/${encodeURIComponent(id)}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),

  fetchAdminAnalytics: (range: string, from?: string, to?: string) => {
    const params = new URLSearchParams({ range });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return requestApi<AdminAnalyticsPayload>(`/admin/analytics?${params.toString()}`);
  },
  fetchBackupJson: () => requestApi<Record<string, unknown>>('/admin/backup'),
  restoreBackupJson: (payload: Record<string, unknown>) =>
    requestApi<void>('/admin/restore', { method: 'POST', body: JSON.stringify(payload) }),

  // Kundali Maker Leads & Chart Export
  recordKundaliLead: (lead: Partial<KundaliLead>) =>
    requestApi<KundaliLead>('/kundali/leads', { method: 'POST', body: JSON.stringify(lead) }),
  fetchKundaliLeads: (limit = 200) =>
    requestApi<KundaliLead[]>(`/kundali/leads?limit=${limit}`),
  downloadKundaliLeadPdf: async (leadId: string, filename = 'Kundali.pdf'): Promise<boolean> => {
    try {
      const token = inMemoryAuthToken || '';
      const res = await fetch(`${V1_PREFIX}/kundali/leads/${encodeURIComponent(leadId)}/pdf`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return false;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  },
};
