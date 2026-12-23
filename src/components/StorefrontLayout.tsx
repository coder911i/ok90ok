import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { PageRoute, ProductCategory } from '../types/store';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SmartImage } from './SmartImage';
import { GlassButton } from './ui/GlassButton';
import { GlassInput } from './ui/GlassInput';
import { GeminiChatWidget } from './GeminiChatWidget';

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
    selectedCategoryFilter,
    profile,
    settings,
    whatsappConfig,
    subscribeNewsletter,
    lastMiniCartToast,
    dismissMiniCartToast,
  } = useStore();

  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [spiritualMenuOpen, setSpiritualMenuOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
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
  const spiritualMenuRef = useRef<HTMLDivElement>(null);
  const servicesMenuRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const visibleCategories = categories.filter((c) => c.visible).sort((a, b) => a.order - b.order);

  // Resolve real category IDs dynamically for direct nav links without inventing nonexistent categories
  const gemstoneCat = visibleCategories.find((c) => /gemstone/i.test(c.id) || /gemstone/i.test(c.label));
  const rudrakshaCat = visibleCategories.find((c) => /rudraksh/i.test(c.id) || /rudraksh/i.test(c.label));
  const otherSpiritualCategories = visibleCategories.filter(
    (c) => c.id !== gemstoneCat?.id && c.id !== rudrakshaCat?.id
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target as Node)) {
        setShopMenuOpen(false);
      }
      if (spiritualMenuRef.current && !spiritualMenuRef.current.contains(e.target as Node)) {
        setSpiritualMenuOpen(false);
      }
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(e.target as Node)) {
        setServicesMenuOpen(false);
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
    setSpiritualMenuOpen(false);
    setServicesMenuOpen(false);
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

  const navLinkClass = (active: boolean) =>
    `font-label text-[12.5px] xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 px-2 xl:px-2.5 py-2 rounded-md cursor-pointer ${
      active
        ? 'text-[#006874] bg-[#F3F1EC]/70'
        : 'text-[#3D484E] hover:text-[#006874] hover:bg-[#F5F3EE]/60'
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
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-sm border-b border-[#E5E2DA]">
        {/* Top Announcement Bar */}
        {activeAnnouncement && !announcementDismissed && (
          <div className="bg-[#172126] text-[#F5F3EE] px-3 sm:px-6 py-2 flex items-center justify-between gap-2 text-[11px] leading-tight">
            <div className="flex items-center justify-center gap-2 min-w-0 flex-1 max-w-[1320px] mx-auto text-center">
              <span className="truncate text-[#EAE7E0]">{activeAnnouncement.text}</span>
              {activeAnnouncement.linkLabel && activeAnnouncement.linkRoute && (
                <button
                  type="button"
                  onClick={() => navigate(activeAnnouncement.linkRoute!)}
                  className="font-semibold text-[#E8C87A] hover:text-[#F5DC9B] underline underline-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {activeAnnouncement.linkLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors flex items-center justify-center cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        <div className="relative max-w-[1360px] mx-auto px-2.5 sm:px-5 lg:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Mark & Official Wordmark (compact stacked on xs so ALL icons fit cleanly) */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006874] rounded-md cursor-pointer"
          >
            <img
              src="/favicon.png"
              alt="AstroLogical Solutions"
              width="32"
              height="32"
              className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
            />
            <span className="flex flex-col leading-none sm:flex-row sm:items-baseline sm:gap-1">
              <span className="font-headline text-[13px] sm:text-[18px] xl:text-[20px] font-semibold tracking-[-0.01em] text-[#172126] whitespace-nowrap">
                AstroLogical
              </span>
              <span className="font-headline text-[13px] sm:text-[18px] xl:text-[20px] font-semibold tracking-[-0.01em] text-[#172126] whitespace-nowrap">
                Solutions
              </span>
            </span>
          </button>

          {/* Product-First Single-Line Desktop Navigation (fits cleanly from 1024px+ without pushing icons) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0" aria-label="Primary Navigation">
            <div className="relative" ref={shopMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen((v) => !v);
                  setSpiritualMenuOpen(false);
                  setServicesMenuOpen(false);
                }}
                aria-expanded={shopMenuOpen}
                className={`${navLinkClass(['shop', 'product'].includes(route))} inline-flex items-center gap-0.5`}
              >
                <span>{t('navShop')}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  expand_more
                </span>
              </button>

              {shopMenuOpen && (
                <div className="absolute left-0 mt-2.5 w-[740px] max-w-[92vw] rounded-xl bg-white border border-[#E5E2DA] shadow-[0_20px_50px_-16px_rgba(23,33,38,0.18)] p-6 z-50 max-h-[75vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-[#ECE9E2] pb-3.5 mb-4">
                    <div>
                      <span className="font-label text-[11px] text-[#006874] uppercase tracking-[0.08em] font-semibold">
                        All {visibleCategories.length} Collections
                      </span>
                      <p className="font-body text-xs text-[#5E6A70] mt-0.5">
                        Gemstones, Rudraksha, malas, jewellery, puja essentials &amp; Vastu products
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <GlassButton
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setShopMenuOpen(false);
                          navigate('product-on-demand');
                        }}
                      >
                        Custom Request →
                      </GlassButton>
                      <GlassButton variant="primary" size="xs" rounded="lg" onClick={() => goShopCategory('All')}>
                        View All
                      </GlassButton>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-x-6 gap-y-4">
                    {visibleCategories.map((cat) => {
                      const catCount = products.filter((p) => p.publishStatus === 'published' && p.category === cat.id).length;
                      return (
                        <div key={cat.id} className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => goShopCategory(cat.id)}
                            className="text-left font-title text-[14px] font-semibold text-[#172126] hover:text-[#006874] cursor-pointer flex items-baseline justify-between gap-2"
                          >
                            <span className="truncate">{cat.label}</span>
                            <span className="font-mono text-[11px] text-[#7B8488] tabular-nums shrink-0">
                              {catCount}
                            </span>
                          </button>
                          <ul className="flex flex-col gap-0.5">
                            {cat.subcategories.slice(0, 4).map((sub) => (
                              <li key={sub}>
                                <button
                                  type="button"
                                  onClick={() => goShopCategory(cat.id, sub)}
                                  className="text-left font-body text-xs text-[#5E6A70] hover:text-[#006874] cursor-pointer"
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

            {gemstoneCat && (
              <button
                type="button"
                onClick={() => goShopCategory(gemstoneCat.id)}
                className={navLinkClass(route === 'shop' && selectedCategoryFilter === gemstoneCat.id)}
              >
                Gemstones
              </button>
            )}

            {rudrakshaCat && (
              <button
                type="button"
                onClick={() => goShopCategory(rudrakshaCat.id)}
                className={navLinkClass(route === 'shop' && selectedCategoryFilter === rudrakshaCat.id)}
              >
                Rudraksha
              </button>
            )}

            <div className="relative" ref={spiritualMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setSpiritualMenuOpen((v) => !v);
                  setShopMenuOpen(false);
                  setServicesMenuOpen(false);
                }}
                aria-expanded={spiritualMenuOpen}
                className={`${navLinkClass(
                  route === 'shop' &&
                    selectedCategoryFilter !== 'All' &&
                    selectedCategoryFilter !== gemstoneCat?.id &&
                    selectedCategoryFilter !== rudrakshaCat?.id
                )} inline-flex items-center gap-0.5`}
              >
                <span>Spiritual</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  expand_more
                </span>
              </button>
              {spiritualMenuOpen && (
                <div className="absolute left-0 mt-2.5 w-64 rounded-xl bg-white border border-[#E5E2DA] shadow-[0_20px_50px_-16px_rgba(23,33,38,0.18)] py-2 z-50">
                  {otherSpiritualCategories.slice(0, 10).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => goShopCategory(cat.id)}
                      className="w-full px-4 py-2 text-left font-body text-[13px] text-[#172126] hover:bg-[#F5F3EE] hover:text-[#006874] transition-colors cursor-pointer flex items-center justify-between"
                    >
                      <span className="truncate">{cat.label}</span>
                      <span className="material-symbols-outlined text-[15px] text-[#7B8488]" aria-hidden="true">
                        chevron_right
                      </span>
                    </button>
                  ))}
                  <div className="border-t border-[#ECE9E2] mt-1 pt-1 px-4 py-1.5">
                    <button
                      type="button"
                      onClick={() => goShopCategory('All')}
                      className="font-label text-xs font-semibold text-[#006874] hover:underline cursor-pointer"
                    >
                      Browse All Categories →
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={servicesMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setServicesMenuOpen((v) => !v);
                  setShopMenuOpen(false);
                  setSpiritualMenuOpen(false);
                }}
                aria-expanded={servicesMenuOpen}
                className={`${navLinkClass(
                  ['astrology', 'numerology', 'vastu', 'kundali', 'navagraha', 'solar-system', 'journal', 'article'].includes(route)
                )} inline-flex items-center gap-0.5`}
              >
                <span>Services</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  expand_more
                </span>
              </button>
              {servicesMenuOpen && (
                <div className="absolute left-0 mt-2.5 w-64 rounded-xl bg-white border border-[#E5E2DA] shadow-[0_20px_50px_-16px_rgba(23,33,38,0.18)] py-2 z-50">
                  {(
                    [
                      { label: 'Personal Astrology Consultations', route: 'astrology' as PageRoute, sub: 'Astrology' },
                      { label: 'Free Kundali Generator', route: 'kundali' as PageRoute },
                      { label: 'Numerology Guidance', route: 'numerology' as PageRoute, sub: 'Numerology' },
                      { label: 'Vastu Consultation', route: 'vastu' as PageRoute, sub: 'Vastu' },
                      { label: 'Navagraha Guide', route: 'navagraha' as PageRoute },
                      { label: 'Guides & Journal', route: 'journal' as PageRoute },
                    ] as { label: string; route: PageRoute; sub?: 'Astrology' | 'Numerology' | 'Vastu' }[]
                  ).map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        setServicesMenuOpen(false);
                        navigate(item.route, item.sub ? { consultationService: item.sub } : undefined);
                      }}
                      className="w-full px-4 py-2 text-left font-body text-[13px] text-[#172126] hover:bg-[#F5F3EE] hover:text-[#006874] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" onClick={() => navigate('about')} className={navLinkClass(route === 'about')}>
              About
            </button>

            <button type="button" onClick={() => navigate('contact')} className={navLinkClass(route === 'contact')}>
              {t('navContact')}
            </button>
          </nav>

          {/* Right Action Controls — ALL icons visible & cleanly fitted across mobile, tablet, laptop, desktop */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <div className="mr-0.5 sm:mr-1">
              <LanguageSwitcher compact />
            </div>

            <button
              type="button"
              onClick={() => navigate('wishlist')}
              aria-label={`Wishlist${wishlist.length > 0 ? ` (${wishlist.length} saved)` : ''}`}
              className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                route === 'wishlist' ? 'bg-[#F3F1EC] text-[#006874]' : 'hover:bg-[#F3F1EC] text-[#172126]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                {wishlist.length > 0 ? 'favorite' : 'favorite_border'}
              </span>
              {wishlist.length > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#006874] text-white font-mono text-[9px] leading-none flex items-center justify-center tabular-nums ring-1 ring-white"
                  aria-hidden="true"
                >
                  {wishlist.length > 9 ? '9+' : wishlist.length}
                </span>
              )}
            </button>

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
                  ['profile', 'auth', 'orders', 'product-on-demand'].includes(route)
                    ? 'bg-[#F3F1EC] text-[#006874]'
                    : 'hover:bg-[#F3F1EC] text-[#172126]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                  person
                </span>
                {profile.isSignedIn && (
                  <span
                    className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-1.5 h-1.5 rounded-full bg-success ring-1 ring-white"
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
                route === 'cart' ? 'bg-[#F3F1EC] text-[#006874]' : 'hover:bg-[#F3F1EC] text-[#172126]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[19px]" aria-hidden="true">
                shopping_bag
              </span>
              {cartCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#172126] text-white font-mono text-[9px] leading-none flex items-center justify-center tabular-nums ring-1 ring-white"
                  aria-hidden="true"
                >
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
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
                searchOpen ? 'bg-[#F3F1EC] text-[#006874]' : 'hover:bg-[#F3F1EC] text-[#172126]'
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
              className="lg:hidden w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F3F1EC] hover:bg-[#E9E6DE] text-[#172126] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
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
                    placeholder="Search gemstones, Rudraksha, malas, puja essentials..."
                    className="w-full h-9 pl-9 pr-3 text-xs bg-slate-100 border-0 rounded-lg text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#006874]/30 focus:bg-white transition-colors"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('shop');
                  }}
                  className="h-9 px-3.5 rounded-lg bg-[#006874] text-white text-xs font-semibold hover:bg-[#005560] transition-colors cursor-pointer shrink-0"
                >
                  View All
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
                      className="rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-[#006874] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-title text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                        <p className="font-label text-[11px] text-slate-500 truncate">{p.category}</p>
                      </div>
                      <span className="font-mono text-xs text-[#006874] tabular-nums shrink-0 font-semibold">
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
          <div className="lg:hidden px-3 py-3 bg-[#FAF9F6] border-t border-[#E5E2DA] shadow-lg space-y-2.5 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-1 gap-0.5 text-sm font-medium text-[#172126]">
              {(
                [
                  { label: 'Shop All Products', route: 'shop' },
                  { label: 'Astrology Consultations', route: 'astrology' },
                  { label: 'Free Kundali Generator', route: 'kundali' },
                  { label: 'Numerology', route: 'numerology' },
                  { label: 'Vastu', route: 'vastu' },
                  { label: 'Guides & Journal', route: 'journal' },
                  { label: 'My Account & Orders', route: 'profile' },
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

      {/* Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 inset-x-0 z-[35] bg-white/95 backdrop-blur-md border-t border-[#D9E4EB] shadow-[0_-6px_24px_-8px_rgba(8,22,34,0.14)] rounded-none h-[60px] pb-[env(safe-area-inset-bottom)] px-1 grid grid-cols-5 items-center"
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

      {/* Gemini AI Chatbot Widget */}
      <GeminiChatWidget />

      {!hideFooter && (
        <footer className="bg-[#F3F1EC] border-t border-[#E5E2DA] mt-auto">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[#DFDBD2]">
            <div className="lg:col-span-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/favicon.png"
                  alt="AstroLogical Solutions"
                  width="40"
                  height="40"
                  className="w-10 h-10 object-contain shrink-0"
                />
                <span className="font-headline text-[24px] font-semibold text-[#172126]">AstroLogical Solutions</span>
              </div>
              <p className="font-body text-sm text-[#4F5A60] leading-relaxed max-w-sm">
                Integrated astrology solutions and curated spiritual products — gemstones, Rudraksha, malas, puja and Vastu essentials with insured pan-India delivery.
              </p>
              <span className="font-mono text-xs text-[#5E6A70]">
                Support: {whatsappConfig.supportHours}
              </span>
            </div>

            <div className="lg:col-span-3 grid grid-cols-2 gap-x-4 gap-y-1 font-body text-[13px] text-[#4F5A60]">
              <button type="button" onClick={() => navigate('shop')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Shop All
              </button>
              <button type="button" onClick={() => navigate('astrology')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Astrology Services
              </button>
              <button type="button" onClick={() => navigate('kundali')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Free Kundali
              </button>
              <button type="button" onClick={() => navigate('numerology')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Numerology
              </button>
              <button type="button" onClick={() => navigate('vastu')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Vastu
              </button>
              <button type="button" onClick={() => navigate('journal')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Guides &amp; Journal
              </button>
              <button type="button" onClick={() => navigate('about')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                About Us
              </button>
              <button type="button" onClick={() => navigate('contact')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Contact Us
              </button>
              <button type="button" onClick={() => navigate('orders')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Track Order
              </button>
              <button type="button" onClick={() => navigate('faq')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                FAQ &amp; Help
              </button>
              <button type="button" onClick={() => navigate('product-on-demand')} className="text-left hover:text-[#006874] py-1 cursor-pointer">
                Custom Request
              </button>
              <button type="button" onClick={() => navigate('admin-login')} className="text-left text-[#006874] hover:underline py-1 cursor-pointer">
                Admin Portal
              </button>
              {settings.googleBusinessReviewUrl && (
                <a
                  href={settings.googleBusinessReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 text-left text-[#006874] font-semibold hover:underline py-1"
                >
                  Review us on Google →
                </a>
              )}
            </div>

            {/* Newsletter Subscription in Footer */}
            <form onSubmit={handleFooterNewsletter} className="lg:col-span-5 flex flex-col gap-3">
              <span className="font-title text-[15px] font-semibold text-[#172126]">Subscribe for Updates</span>
              <p className="font-body text-xs text-[#5E6A70]">
                Occasional updates on new arrivals, seasonal collections, and practical guides.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 min-w-0">
                  <GlassInput
                    type="email"
                    value={footerEmail}
                    onChange={(e) => setFooterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                  />
                </div>
                <GlassButton type="submit" variant="primary" size="md" rounded="lg">
                  Subscribe
                </GlassButton>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-body text-[#5E6A70]">
                {['New products', 'Offers', 'New collections'].map((t) => (
                  <label key={t} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={footerTopics.includes(t)}
                      onChange={() => toggleTopic(t)}
                      className="rounded border-[#C8C3B8] text-[#006874]"
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-body text-[#5E6A70] cursor-pointer">
                <input
                  type="checkbox"
                  checked={footerConsent}
                  onChange={(e) => setFooterConsent(e.target.checked)}
                  className="rounded border-[#C8C3B8] text-[#006874]"
                />
                <span>I agree to receive email updates (unsubscribe anytime).</span>
              </label>
              {footerFeedback && (
                <p className={`font-mono text-xs ${footerFeedback.ok ? 'text-success' : 'text-error'}`}>{footerFeedback.msg}</p>
              )}
            </form>
          </div>

          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="font-body text-xs text-[#5E6A70]">
              © 2026 AstroLogical Solutions. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 font-body text-xs text-[#4F5A60]">
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'privacy' })} className="hover:text-[#006874] cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'terms' })} className="hover:text-[#006874] cursor-pointer">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'shipping' })} className="hover:text-[#006874] cursor-pointer">
                Shipping Policy
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'refund' })} className="hover:text-[#006874] cursor-pointer">
                Cancellation &amp; Refund
              </button>
              <button type="button" onClick={() => navigate('legal', { legalDoc: 'business-gst' })} className="hover:text-[#006874] cursor-pointer">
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
