import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { PageRoute, ProductCategory } from '../types/store';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SmartImage } from './SmartImage';
import { GlassButton } from './ui/GlassButton';
import { GlassInput } from './ui/GlassInput';

interface StorefrontLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export const StorefrontLayout: React.FC<StorefrontLayoutProps> = ({ children, hideFooter = false }) => {
  const { t } = useLanguage();
  const {
    route,
    navigate,
    cart,
    wishlist,
    products,
    categories,
    announcements,
    promoPopup,
    backendStatus,
    backendError,
    retryBootstrap,
    searchQuery,
    setSearchQuery,
    profile,
    settings,
    whatsappConfig,
    subscribeNewsletter,
    lastMiniCartToast,
    dismissMiniCartToast,
  } = useStore();

  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [waTopic, setWaTopic] = useState<'Product Guidance' | 'Order Status' | 'Payment & Refunds' | 'Consultation'>('Product Guidance');
  const [waNote, setWaNote] = useState('');
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [promoEligible, setPromoEligible] = useState(false);
  const [promoCopied, setPromoCopied] = useState(false);

  // Footer Newsletter state
  const [footerEmail, setFooterEmail] = useState('');
  const [footerConsent, setFooterConsent] = useState(true);
  const [footerTopics, setFooterTopics] = useState<string[]>(['New products', 'Offers']);
  const [footerFeedback, setFooterFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const accountRef = useRef<HTMLDivElement>(null);
  const shopMenuRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const visibleCategories = categories.filter((c) => c.visible).sort((a, b) => a.order - b.order);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target as Node)) {
        setShopMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Prevent arrival popup interruption: require >= 12s dwell AND user scroll intent
  useEffect(() => {
    if (!promoPopup.enabled || promoDismissed || route.startsWith('admin-')) return;
    let timerDone = false;
    let scrolled = false;
    const tryReveal = () => {
      if (timerDone && scrolled) setPromoEligible(true);
    };
    const timer = window.setTimeout(() => {
      timerDone = true;
      tryReveal();
    }, 12000);
    const onScroll = () => {
      if (window.scrollY > 280) {
        scrolled = true;
        tryReveal();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [promoPopup.enabled, promoDismissed, route]);

  const searchResults = searchQuery.trim()
    ? products
        .filter((p) => p.publishStatus === 'published')
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.graha.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
        )
    : products.filter((p) => p.publishStatus === 'published').slice(0, 4);

  const goShopCategory = (cat: 'All' | ProductCategory, sub = '') => {
    setShopMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('shop', { categoryFilter: cat, subcategoryFilter: sub, featuredGroup: '' });
  };

  const handleFooterNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!footerConsent) {
      setFooterFeedback({ ok: false, msg: 'Please tick the consent box to subscribe.' });
      return;
    }
    const res = subscribeNewsletter(footerEmail, footerTopics);
    setFooterFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setFooterEmail('');
  };

  const toggleTopic = (topic: string) => {
    setFooterTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));
  };

  const waPresetReplies: Record<typeof waTopic, string> = {
    'Product Guidance': 'Share your preferred Mukhi, bead diameter (mm), or gemstone carat for studio lab guidance.',
    'Order Status': 'Share your #ALS order number to receive live Shiprocket AWB & QC tracking status.',
    'Payment & Refunds': 'Need help with a UPI retry, GST invoice copy, or 7-day sealed return? Message our billing desk.',
    Consultation: 'Book 1-to-1 Astrology, Numerology, Mobile Numerology, or Vastu with Acharya Maniesh RK Sharma.',
  };

  const waLinkHref = `https://wa.me/${whatsappConfig.phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    `${whatsappConfig.defaultMessage} [${waTopic}]${waNote.trim() ? `: ${waNote.trim()}` : ''}`
  )}`;

  const navLinkClass = (active: boolean) =>
    `font-label text-label-sm whitespace-nowrap shrink-0 transition-all duration-150 px-3 py-1.5 rounded-full ${
      active
        ? 'bg-light-primary-container/90 text-light-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]'
        : 'text-light-on-surface-variant hover:text-light-primary hover:bg-white/60'
    }`;

  const activeAnnouncement = announcements.find((a) => a.active);

  const todayIso = new Date().toISOString().slice(0, 10);
  const isPromoScheduled =
    promoPopup.enabled &&
    (!promoPopup.startsAt || todayIso >= promoPopup.startsAt) &&
    (!promoPopup.endsAt || todayIso <= promoPopup.endsAt);

  const checkPromoFrequencyAllowed = (): boolean => {
    if (promoDismissed) return false;
    if (typeof window === 'undefined') return false;
    const stamp = promoPopup.updatedAt || 'v1';
    if (promoPopup.frequency === 'once_per_session') {
      return window.sessionStorage.getItem(`als_promo_seen_${stamp}`) !== '1';
    }
    if (promoPopup.frequency === 'once_per_day') {
      const last = Number(window.localStorage.getItem(`als_promo_day_${stamp}`) || '0');
      return Date.now() - last > 86400000;
    }
    return true;
  };

  const showPromoModal =
    promoEligible &&
    isPromoScheduled &&
    !route.startsWith('admin-') &&
    route !== 'solar-system' &&
    checkPromoFrequencyAllowed();

  const dismissPromoModal = () => {
    setPromoDismissed(true);
    const stamp = promoPopup.updatedAt || 'v1';
    try {
      if (promoPopup.frequency === 'once_per_session') {
        window.sessionStorage.setItem(`als_promo_seen_${stamp}`, '1');
      } else if (promoPopup.frequency === 'once_per_day') {
        window.localStorage.setItem(`als_promo_day_${stamp}`, String(Date.now()));
      }
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-light-on-surface pb-24 lg:pb-0">
      {backendStatus === 'error' && (
        <div role="alert" className="bg-error/10 border-b border-error/30 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-3 text-xs font-body text-error">
          <span>{backendError || 'Live server synchronization paused.'}</span>
          <GlassButton size="xs" variant="danger" onClick={() => void retryBootstrap()}>
            Retry Sync
          </GlassButton>
        </div>
      )}

      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-30 w-full bg-white border-b border-slate-200/80">
        {/* Top Announcement Bar */}
        {activeAnnouncement && !announcementDismissed && (
          <div className="bg-[#0B101E] text-slate-100 px-3 sm:px-6 py-2 flex items-center justify-between gap-2 text-[11px] leading-tight">
            <div className="flex items-center gap-1.5 min-w-0 flex-1 max-w-[1320px] mx-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4C95D] shrink-0" aria-hidden="true" />
              <span className="truncate text-slate-200">{activeAnnouncement.text}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {activeAnnouncement.linkLabel && activeAnnouncement.linkRoute && (
                <button
                  type="button"
                  onClick={() => navigate(activeAnnouncement.linkRoute!)}
                  className="font-semibold text-[#F4C95D] hover:text-[#F9DA83] underline underline-offset-2 decoration-[#F4C95D]/70 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {activeAnnouncement.linkLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setAnnouncementDismissed(true)}
                aria-label="Dismiss announcement"
                className="text-slate-400 hover:text-white p-0.5 rounded transition-colors flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          </div>
        )}

        <div className="relative max-w-[1320px] mx-auto px-2 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1">
          {/* Brand Mark & Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#265D66] rounded-md cursor-pointer"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0 sm:w-6 sm:h-6 text-[#265D66]"
              aria-hidden="true"
            >
              <circle cx="16" cy="16" r="14" fill="#EAF3F4" />
              <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="2" />
              <path
                d="M16 3.5V6.5M16 25.5V28.5M3.5 16H6.5M25.5 16H28.5M7.16 7.16L9.28 9.28M22.72 22.72L24.84 24.84M24.84 7.16L22.72 9.28M9.28 22.72L7.16 24.84"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-headline text-[16px] sm:text-[22px] font-bold tracking-[-0.01em] text-slate-900 leading-none whitespace-nowrap">
              Astro Logical
              <sup className="text-[8px] sm:text-[9px] font-body font-semibold text-slate-500 ml-0.5">™</sup>
            </span>
          </button>

          {/* PRD Primary Nav: Home, Shop, Astrology, Numerology, Vastu, About Us, Contact Us, My Account, Cart */}
          <nav className="hidden xl:flex items-center gap-1.5" aria-label="Primary Navigation">
            <button type="button" onClick={() => navigate('home')} className={navLinkClass(route === 'home')}>
              {t('navHome')}
            </button>

            <div className="relative" ref={shopMenuRef}>
              <button
                type="button"
                onClick={() => setShopMenuOpen((v) => !v)}
                aria-expanded={shopMenuOpen}
                className={`${navLinkClass(['shop', 'product'].includes(route))} inline-flex items-center gap-0.5 cursor-pointer`}
              >
                <span>{t('navShop')}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  expand_more
                </span>
              </button>

              {shopMenuOpen && (
                <div className="absolute left-0 mt-3 w-[760px] max-w-[92vw] rounded-2xl glass-card-elevated p-5 z-50 max-h-[75vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-3 mb-4">
                    <div>
                      <span className="font-label text-label-sm text-light-primary uppercase">
                        All {visibleCategories.length} Collections
                      </span>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        Browse authentic Rudraksh, Shivling, Shankh, Gemstones, Vastu &amp; bespoke items
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <GlassButton
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setShopMenuOpen(false);
                          navigate('product-on-demand');
                        }}
                      >
                        Product on Demand →
                      </GlassButton>
                      <GlassButton variant="primary" size="xs" onClick={() => goShopCategory('All')}>
                        View All
                      </GlassButton>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {visibleCategories.map((cat) => {
                      const catCount = products.filter((p) => p.publishStatus === 'published' && p.category === cat.id).length;
                      return (
                        <div key={cat.id} className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => goShopCategory(cat.id)}
                            className="text-left font-title text-title-md text-light-on-surface hover:text-light-primary cursor-pointer flex items-baseline justify-between gap-2"
                          >
                            <span className="truncate">{cat.label}</span>
                            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums shrink-0">
                              {catCount}
                            </span>
                          </button>
                          <ul className="flex flex-col gap-0.5">
                            {cat.subcategories.slice(0, 4).map((sub) => (
                              <li key={sub}>
                                <button
                                  type="button"
                                  onClick={() => goShopCategory(cat.id, sub)}
                                  className="text-left font-body text-xs text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                                >
                                  {sub}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('kundali')}
              className={navLinkClass(route === 'kundali')}
            >
              {t('navKundali')}
            </button>

            <button
              type="button"
              onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
              className={navLinkClass(route === 'astrology' || route === 'navagraha')}
            >
              {t('navAstrology')}
            </button>

            <button
              type="button"
              onClick={() => navigate('numerology', { consultationService: 'Numerology' })}
              className={navLinkClass(route === 'numerology')}
            >
              {t('navNumerology')}
            </button>

            <button
              type="button"
              onClick={() => navigate('vastu', { consultationService: 'Vastu' })}
              className={navLinkClass(route === 'vastu')}
            >
              {t('navVastu')}
            </button>

            <button type="button" onClick={() => navigate('journal')} className={navLinkClass(route === 'journal' || route === 'article')}>
              {t('navJournal')}
            </button>

            <button type="button" onClick={() => navigate('about')} className={navLinkClass(route === 'about')}>
              {t('navAbout')}
            </button>

            <button type="button" onClick={() => navigate('contact')} className={navLinkClass(route === 'contact')}>
              {t('navContact')}
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-0 sm:gap-1 shrink-0">
            <div className="mr-2 sm:mr-3">
              <LanguageSwitcher compact />
            </div>

            <div className="sm:relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => {
                  const willOpen = !accountOpen;
                  setAccountOpen(willOpen);
                  if (willOpen) {
                    setSearchOpen(false);
                    setMobileMenuOpen(false);
                  }
                }}
                aria-expanded={accountOpen}
                aria-label="Account"
                className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  ['profile', 'auth', 'orders', 'wishlist', 'product-on-demand'].includes(route)
                    ? 'bg-slate-100 text-[#265D66]'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                  person
                </span>
                {profile.isSignedIn && (
                  <span
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-success ring-2 ring-white"
                    aria-hidden="true"
                  />
                )}
              </button>

              {accountOpen && (
                <div className="absolute inset-x-3 top-full mt-1.5 sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-1.5 sm:w-72 rounded-xl bg-white border border-slate-200 shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-light-outline-variant/60 flex items-center justify-between gap-2">
                    <p className="font-label text-label-sm text-light-on-surface truncate">
                      {profile.isSignedIn ? `${profile.fullName} (${profile.authProvider})` : 'Guest Session'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('auth');
                      }}
                      className="font-label text-label-sm text-light-primary hover:underline shrink-0 cursor-pointer"
                    >
                      {profile.isSignedIn ? 'Switch' : 'Sign In / OTP'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('profile');
                    }}
                    className="w-full px-4 py-2.5 text-left font-body text-body-md text-light-on-surface hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      badge
                    </span>
                    Profile, Consultations &amp; Security
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('orders');
                    }}
                    className="w-full px-4 py-2.5 text-left font-body text-body-md text-light-on-surface hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      receipt_long
                    </span>
                    My Orders, Invoices &amp; Returns
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('wishlist');
                    }}
                    className="w-full px-4 py-2.5 text-left font-body text-body-md text-light-on-surface hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      favorite_border
                    </span>
                    My Wishlist ({wishlist.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('product-on-demand');
                    }}
                    className="w-full px-4 py-2.5 text-left font-body text-body-md text-light-on-surface hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      handyman
                    </span>
                    Product on Demand
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('faq');
                    }}
                    className="w-full px-4 py-2.5 text-left font-body text-body-md text-light-on-surface hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                      help_outline
                    </span>
                    FAQ &amp; Policies
                  </button>
                  <div className="border-t border-light-outline-variant/60 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('admin-login');
                      }}
                      className="w-full px-4 py-2.5 text-left font-label text-label-sm text-light-primary hover:bg-light-primary-container/70 flex items-center gap-2.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        admin_panel_settings
                      </span>
                      Studio Admin Portal
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('cart')}
              aria-label={`Shopping bag${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
              className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                route === 'cart' ? 'bg-slate-100 text-[#265D66]' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span
                  className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-1.5 h-1.5 rounded-full bg-[#265D66] ring-2 ring-white"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const willOpen = !searchOpen;
                setSearchOpen(willOpen);
                if (willOpen) {
                  setMobileMenuOpen(false);
                  setAccountOpen(false);
                }
              }}
              aria-expanded={searchOpen}
              aria-label="Search"
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                searchOpen ? 'bg-slate-100 text-[#265D66]' : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                search
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                const willOpen = !mobileMenuOpen;
                setMobileMenuOpen(willOpen);
                if (willOpen) {
                  setSearchOpen(false);
                  setAccountOpen(false);
                }
              }}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="xl:hidden w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-900 flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-0.5"
            >
              {mobileMenuOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="px-3 sm:px-6 lg:px-8 pb-3 pt-2 bg-white border-t border-slate-100 shadow-md">
            <div className="max-w-[1320px] mx-auto flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 flex items-center min-w-0">
                  <span
                    className="material-symbols-outlined text-[18px] text-slate-400 absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search yantras, gemstones, consultations..."
                    className="w-full h-9 pl-9 pr-3 text-xs bg-slate-100 border-0 rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#265D66]/30 focus:bg-white transition-colors"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('shop');
                  }}
                  className="h-9 px-3 rounded-lg bg-[#0B101E] text-[#F4C95D] text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  All
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {searchResults.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('product', { productId: p.id });
                      }}
                      className="rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-[#265D66] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                        <p className="font-label text-[11px] text-slate-500 truncate">{p.category}</p>
                      </div>
                      <span className="font-mono text-xs text-[#265D66] tabular-nums shrink-0 font-semibold">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Expandable Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden px-3 py-3 bg-slate-50 border-t border-slate-200/80 shadow-lg space-y-2.5 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-1 gap-0.5 text-sm font-medium text-slate-800">
              {(
                [
                  { label: 'Shop All Products', route: 'shop' },
                  { label: 'Free Kundali Maker', route: 'kundali' },
                  { label: 'Astrology Consultations', route: 'astrology' },
                  { label: 'Numerology', route: 'numerology' },
                  { label: 'Vastu', route: 'vastu' },
                  { label: 'Vedic Journal', route: 'journal' },
                  { label: 'My Account & Profile', route: 'profile' },
                  { label: 'My Wishlist', route: 'wishlist' },
                  { label: 'Product on Demand', route: 'product-on-demand' },
                  { label: 'About Us', route: 'about' },
                  { label: 'Contact Us', route: 'contact' },
                ] as { label: string; route: PageRoute }[]
              ).map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate(item.route);
                  }}
                  className={`px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                    route === item.route ? 'bg-white text-[#265D66] font-semibold' : 'hover:bg-white text-slate-800'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="material-symbols-outlined text-[16px] text-slate-400" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              ))}
            </div>

            {visibleCategories.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80 flex flex-wrap gap-1.5">
                {visibleCategories.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => goShopCategory(c.id)}
                    className="px-2.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-[#265D66] hover:border-[#265D66] transition-colors cursor-pointer"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('orders');
                }}
                className="text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
              >
                Track Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(profile.isSignedIn ? 'profile' : 'auth');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#0B101E] text-[#F4C95D] text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {profile.isSignedIn ? 'My Profile' : 'Google Sign-In · 5% Off'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mini-cart add confirmation banner */}
      {lastMiniCartToast && (
        <div
          role="status"
          className="glass-subtle border-b border-light-primary/25 px-3 sm:px-6 py-2.5 text-light-on-primary-container"
        >
          <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <span className="font-body text-body-md font-medium">{lastMiniCartToast}</span>
            <div className="flex items-center gap-2">
              <GlassButton
                variant="primary"
                size="xs"
                onClick={() => {
                  dismissMiniCartToast();
                  navigate('cart');
                }}
              >
                View Cart &amp; Checkout
              </GlassButton>
              <GlassButton variant="ghost" size="xs" onClick={dismissMiniCartToast}>
                Continue Shopping
              </GlassButton>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col">{children}</div>

      {/* Liquid Glass Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-2.5 inset-x-3 z-30 glass-dock rounded-2xl h-[58px] px-1 grid grid-cols-5 items-center"
      >
        {(
          [
            { label: 'Home', icon: 'home', target: 'home' as PageRoute, active: route === 'home' },
            { label: 'Shop', icon: 'storefront', target: 'shop' as PageRoute, active: route === 'shop' || route === 'product' },
            { label: 'Orders', icon: 'local_shipping', target: 'orders' as PageRoute, active: route === 'orders' },
            { label: 'Profile', icon: 'person', target: 'profile' as PageRoute, active: route === 'profile' || route === 'auth' },
            { label: 'Bag', icon: 'shopping_bag', target: 'cart' as PageRoute, active: route === 'cart', badge: cartCount },
          ]
        ).map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.target)}
            className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl transition-colors ${
              item.active ? 'text-light-primary font-semibold' : 'text-light-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {item.icon}
            </span>
            <span className="font-label text-[10px] leading-none">{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute top-1 right-2.5 min-w-4 h-4 px-1 rounded-full bg-light-primary text-white font-mono text-[10px] flex items-center justify-center tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Persistent Floating WhatsApp Support Button & Assistant Drawer (R10) */}
      {whatsappConfig.enabled && (
        <div className="fixed bottom-20 lg:bottom-6 right-3 sm:right-5 z-40 flex flex-col items-end gap-3">
          {waOpen && (
            <div
              role="dialog"
              aria-label="WhatsApp Support Assistant"
              className="w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl glass-modal overflow-hidden flex flex-col"
            >
              <div className="bg-gradient-to-r from-light-primary to-deep-aqua text-white px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-title text-title-md">Astro Logical™ WhatsApp Desk</p>
                  <p className="font-mono text-[11px] opacity-90">{whatsappConfig.supportHours}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setWaOpen(false)}
                  aria-label="Close WhatsApp Assistant"
                  className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md">close</span>
                </button>
              </div>
              <div className="p-4 flex flex-col gap-3">
                <span className="font-label text-label-sm text-light-on-surface-variant">Select Enquiry Topic</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Product Guidance', 'Order Status', 'Payment & Refunds', 'Consultation'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setWaTopic(t)}
                      className={`rounded-xl px-2.5 min-h-[38px] font-label text-[11px] text-left transition-all cursor-pointer ${
                        waTopic === t
                          ? 'bg-light-primary text-white shadow-sm'
                          : 'glass-subtle text-light-on-surface hover:bg-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl glass-subtle p-3 font-body text-xs text-light-on-surface-variant">
                  {waPresetReplies[waTopic]}
                </div>
                <GlassInput
                  type="text"
                  value={waNote}
                  onChange={(e) => setWaNote(e.target.value)}
                  placeholder="Optional SKU, Order ID, or question..."
                />
                <div className="flex items-center gap-2">
                  <a
                    href={waLinkHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-success text-white min-h-[42px] px-4 font-label text-label-sm hover:opacity-95 whitespace-nowrap shadow-md"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      chat
                    </span>
                    Continue on WhatsApp
                  </a>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setWaOpen(false);
                      navigate('contact');
                    }}
                  >
                    Ticket
                  </GlassButton>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setWaOpen((v) => !v)}
            aria-label="WhatsApp Support"
            className="inline-flex items-center gap-2 rounded-full bg-success text-white border border-white/40 px-4 min-h-[46px] shadow-[0_10px_28px_-6px_rgba(30,130,76,0.55)] hover:brightness-105 transition-transform active:scale-95 font-label text-label-sm whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              chat
            </span>
            <span className="hidden sm:inline">WhatsApp Help</span>
          </button>
        </div>
      )}

      {!hideFooter && (
        <footer className="glass-subtle border-t border-white/70 mt-auto">
          <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-light-outline-variant/60">
            <div className="lg:col-span-4 flex flex-col gap-3">
              <span className="font-headline text-headline-md text-light-on-surface">Astro Logical™ Solutions</span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Pure Nepal-sourced Rudraksha, natural gemstones, Vastu essentials, and Vedic consultations — insured pan-India delivery.
              </p>
              <span className="font-mono text-xs text-light-on-surface-variant">
                Support: {whatsappConfig.supportHours}
              </span>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 gap-2 font-label text-label-sm text-light-on-surface-variant">
              <button type="button" onClick={() => navigate('shop')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Shop All
              </button>
              <button type="button" onClick={() => navigate('kundali')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Free Kundali
              </button>
              <button type="button" onClick={() => navigate('navagraha')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Navagraha Hub
              </button>
              <button type="button" onClick={() => navigate('astrology')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Consultations
              </button>
              <button type="button" onClick={() => navigate('product-on-demand')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Product on Demand
              </button>
              <button type="button" onClick={() => navigate('journal')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Vedic Journal
              </button>
              <button type="button" onClick={() => navigate('about')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                About Us
              </button>
              <button type="button" onClick={() => navigate('faq')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                FAQ &amp; Help
              </button>
              <button type="button" onClick={() => navigate('orders')} className="text-left hover:text-light-primary py-1 cursor-pointer">
                Track Order
              </button>
              <button type="button" onClick={() => navigate('admin-login')} className="text-left text-light-primary hover:underline py-1 cursor-pointer">
                Admin Portal
              </button>
              {settings.googleBusinessReviewUrl && (
                <a
                  href={settings.googleBusinessReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 text-left text-light-primary font-semibold hover:underline py-1"
                >
                  Review us on Google →
                </a>
              )}
            </div>

            {/* R11 Newsletter Subscription in Footer */}
            <form onSubmit={handleFooterNewsletter} className="lg:col-span-5 flex flex-col gap-3">
              <span className="font-title text-title-md text-light-on-surface">Subscribe to Studio Updates</span>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0">
                  <GlassInput
                    type="email"
                    value={footerEmail}
                    onChange={(e) => setFooterEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    required
                  />
                </div>
                <GlassButton type="submit" variant="primary" size="md">
                  Subscribe
                </GlassButton>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-body text-light-on-surface-variant">
                {['New products', 'Offers', 'New collections', 'Astrology & numerology updates'].map((t) => (
                  <label key={t} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={footerTopics.includes(t)}
                      onChange={() => toggleTopic(t)}
                      className="rounded border-light-outline text-light-primary"
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-body text-light-on-surface-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={footerConsent}
                  onChange={(e) => setFooterConsent(e.target.checked)}
                  className="rounded border-light-outline text-light-primary"
                />
                <span>I agree to receive email updates (one-click unsubscribe in every email).</span>
              </label>
              {footerFeedback && (
                <p className={`font-mono text-xs ${footerFeedback.ok ? 'text-success' : 'text-error'}`}>{footerFeedback.msg}</p>
              )}
            </form>
          </div>

          <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-body text-xs text-light-on-surface-variant">
              © 2026 Astro Logical™ Solutions. Healthy · Vedic · Lifestyle.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 font-label text-label-sm text-light-on-surface-variant">
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'privacy' })} className="hover:text-light-primary cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'terms' })} className="hover:text-light-primary cursor-pointer">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'shipping' })} className="hover:text-light-primary cursor-pointer">
                Shipping Policy
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'refund' })} className="hover:text-light-primary cursor-pointer">
                Cancellation &amp; Refund
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'business-gst' })} className="hover:text-light-primary cursor-pointer">
                Business &amp; GST Details
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* Admin-Controlled Promotional Coupon Pop-up */}
      {showPromoModal && (
        <div
          className="fixed inset-0 z-50 bg-space-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={promoPopup.title}
        >
          <div className="w-full max-w-lg glass-modal rounded-2xl overflow-hidden flex flex-col">
            <div className="relative h-44 bg-midnight-navy overflow-hidden">
              <SmartImage
                src={promoPopup.bannerImageUrl}
                imageKey={promoPopup.bannerImageKey}
                alt={promoPopup.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={dismissPromoModal}
                aria-label="Close promotional offer"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-space-black/70 text-white flex items-center justify-center hover:bg-space-black cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
                {promoPopup.discountText}
              </span>
              <h2 className="font-display text-headline-md text-light-on-surface">{promoPopup.title}</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{promoPopup.description}</p>
              {promoPopup.couponCode && (
                <div className="glass-subtle rounded-xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-label text-[11px] text-light-on-surface-variant block">Promo Code</span>
                    <span className="font-mono text-title-md text-light-primary font-semibold">
                      {promoPopup.couponCode}
                    </span>
                  </div>
                  <GlassButton
                    type="button"
                    size="xs"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard?.writeText(promoPopup.couponCode);
                      setPromoCopied(true);
                      setTimeout(() => setPromoCopied(false), 2500);
                    }}
                  >
                    {promoCopied ? 'Copied!' : 'Copy Code'}
                  </GlassButton>
                </div>
              )}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <GlassButton
                  type="button"
                  variant="primary"
                  size="md"
                  className="flex-1"
                  onClick={() => {
                    dismissPromoModal();
                    navigate(promoPopup.ctaRoute || 'shop');
                  }}
                >
                  {promoPopup.ctaLabel || 'Claim Offer'}
                </GlassButton>
                <GlassButton type="button" variant="secondary" size="md" onClick={dismissPromoModal}>
                  Not Now
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
