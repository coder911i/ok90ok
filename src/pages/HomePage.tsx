import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ConfiguredCouriersRow } from '../components/CourierLogos';
import {
  AuthenticVsTreatedSection,
  BestsellersShowcaseCarousel,
  CircularCollectionsRow,
  EditorialBlogsSection,
  ExploreCollectionsBento,
  FeaturedProductsCarousel,
  HorizontalOriginJourneyCard,
  ReviewsCarouselSection,
  SocialInstagramCarousel,
  TrustMarqueeStrip,
} from '../components/NaturalShankhSections';
import { QuickViewModal } from '../components/QuickViewModal';
import { SmartImage } from '../components/SmartImage';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { CouponBadgeStrip, formatCouponBenefit, getActiveCoupons } from '../components/ui/CouponBadgeStrip';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { ProductCard } from '../components/ui/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/seedData';
import { FeaturedGroupName, ImageKey, Product, ProductCategory } from '../types/store';

const HeroSanctuary3D = lazy(() => import('../components/HeroSanctuary3D'));

function resolveCategoryImageKey(label: string, fallbackKey: ImageKey): ImageKey {
  if (/gemstone|ratna|sapphire|ruby|emerald/i.test(label)) return 'gemstonesCollection';
  if (/pooja|puja|vastu|yantra|shankh|temple/i.test(label)) return 'pujaVastu';
  if (/rudraksh/i.test(label)) return 'rudraksha';
  if (/mala|tulsi|wood|bracelet|jewel/i.test(label)) return 'tulsiMala';
  if (/crystal/i.test(label)) return 'crystalTree';
  return fallbackKey;
}

export const HomePage: React.FC = () => {
  const { t } = useLanguage();
  const {
    products,
    categories,
    orders,
    bestSellerMode,
    reviews,
    articles,
    coupons,
    shippingRules,
    wishlist,
    heroConfig,
    banners,
    whyChooseUs,
    settings,
    subscribeNewsletter,
    navigate,
    addToCart,
    toggleWishlist,
    backendStatus,
  } = useStore();

  const [activeCollectionTab, setActiveCollectionTab] = useState<'All' | ProductCategory>('All');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [newsFeedback, setNewsFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.publishStatus === 'published'),
    [products]
  );

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );

  const activeCoupons = useMemo(() => getActiveCoupons(coupons), [coupons]);

  const activeBanners = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return (banners ?? []).filter(
      (b) =>
        b.active &&
        (!b.startDate || todayIso >= b.startDate) &&
        (!b.endDate || todayIso <= b.endDate)
    );
  }, [banners]);

  const getCouponHintForProduct = (prod: Product): string | undefined => {
    const eligible = activeCoupons.find((c) => prod.price >= c.minOrderValue);
    if (!eligible) return undefined;
    return `${formatCouponBenefit(eligible)} · Code ${eligible.code}`;
  };

  // Prioritize real database categories that actually contain published products
  const categoryCards = useMemo(() => {
    const withCounts = visibleCategories.map((cat) => {
      const catItems = publishedProducts.filter((p) => p.category === cat.id);
      const repImage = cat.imageUrl || catItems.find((i) => i.imageUrl)?.imageUrl;
      return {
        cat,
        count: catItems.length,
        repImage,
        imageKey: resolveCategoryImageKey(cat.label, cat.imageKey),
      };
    });
    const populated = withCounts.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
    return populated.length > 0 ? populated.slice(0, 8) : withCounts.slice(0, 6);
  }, [visibleCategories, publishedProducts]);

  const populatedTabs = useMemo(
    () => categoryCards.slice(0, 5).map((c) => c.cat.id),
    [categoryCards]
  );

  // Honest Best Sellers (PRD R04)
  const bestSellers = useMemo(() => {
    if (bestSellerMode === 'auto') {
      const unitsSold = new Map<string, number>();
      for (const ord of orders) {
        if (ord.status === 'Cancelled') continue;
        for (const item of ord.items) {
          unitsSold.set(item.productId, (unitsSold.get(item.productId) || 0) + item.quantity);
        }
      }
      const ranked = publishedProducts
        .filter((p) => (unitsSold.get(p.id) || 0) > 0)
        .sort((a, b) => (unitsSold.get(b.id) || 0) - (unitsSold.get(a.id) || 0))
        .slice(0, 4);
      if (ranked.length > 0) return ranked;
    }
    const flagged = publishedProducts.filter((p) => p.isBestSeller).slice(0, 4);
    return flagged.length > 0 ? flagged : publishedProducts.slice(0, 4);
  }, [publishedProducts, orders, bestSellerMode]);

  // Balanced catalog showcase for tabbed section
  const catalogProducts = useMemo(() => {
    if (activeCollectionTab !== 'All') {
      return publishedProducts.filter((p) => p.category === activeCollectionTab).slice(0, 8);
    }
    const picked: Product[] = [];
    const seenIds = new Set<string>();
    const catOrder = categoryCards.map((c) => c.cat.id);
    for (let round = 0; round < 3 && picked.length < 8; round++) {
      for (const catId of catOrder) {
        const match = publishedProducts.find((p) => p.category === catId && !seenIds.has(p.id));
        if (match) {
          picked.push(match);
          seenIds.add(match.id);
          if (picked.length >= 8) break;
        }
      }
    }
    for (const p of publishedProducts) {
      if (picked.length >= 8) break;
      if (!seenIds.has(p.id)) {
        picked.push(p);
        seenIds.add(p.id);
      }
    }
    return picked;
  }, [publishedProducts, activeCollectionTab, categoryCards]);

  // Distinct New Arrivals
  const newArrivals = useMemo(() => {
    const seen = new Set(bestSellers.map((p) => p.id));
    return publishedProducts.filter((p) => p.isNewArrival && !seen.has(p.id)).slice(0, 4);
  }, [publishedProducts, bestSellers]);

  const approvedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'Approved'),
    [reviews]
  );
  const avgRating =
    approvedReviews.length > 0
      ? (approvedReviews.reduce((s, r) => s + r.ratingValue, 0) / approvedReviews.length).toFixed(1)
      : null;

  const liveArticles = useMemo(
    () => articles.filter((a) => a.status === 'Live').slice(0, 3),
    [articles]
  );

  const getProductRating = (productId: string) => {
    const revs = approvedReviews.filter((r) => r.productId === productId);
    if (revs.length === 0) return { avg: 0, count: 0 };
    return {
      avg: revs.reduce((s, r) => s + r.ratingValue, 0) / revs.length,
      count: revs.length,
    };
  };

  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setNewsFeedback({ ok: false, msg: 'Please tick the consent box to subscribe.' });
      return;
    }
    const res = subscribeNewsletter(email, ['New products', 'Offers']);
    setNewsFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setEmail('');
  };

  const curatedGroups: { group: FeaturedGroupName; label: string; desc: string; imageKey: ImageKey }[] = [
    {
      group: 'Premium Rudraksh',
      label: 'Sacred Origin',
      desc: 'Documented 1–24 Mukhi Nepal & Indonesian beads.',
      imageKey: 'rudraksha',
    },
    {
      group: 'Special Gemstone Bracelets',
      label: 'Wrist Sized',
      desc: 'S / M / L / XL & custom-fitted healing gemstone bracelets.',
      imageKey: 'tulsiMala',
    },
    {
      group: 'Exclusive Pooja Products',
      label: 'Altar Essentials',
      desc: 'Shankh, Panchdhatu yantras & brass ritual vessels.',
      imageKey: 'pujaVastu',
    },
    {
      group: 'AMMOGH™ Premium Collection',
      label: 'Signature Line',
      desc: 'Collector-grade hallmarked gold & rare certified editions.',
      imageKey: 'gemstonesCollection',
    },
  ];

  return (
    <StorefrontLayout>
      {/* 1. Rounded Full-Width 3D Editorial Hero Card (matching Screenshot 230203 frame + interactive 3D altar) */}
      {heroConfig.visible && (
        <div className="px-2 sm:px-4 pt-2 pb-3 bg-white">
          <section className="relative w-full min-h-[450px] sm:min-h-[500px] lg:min-h-[540px] rounded-[18px] bg-[#F8F5EE] overflow-hidden flex items-center justify-center border border-[#EAE2D6]">
            <Suspense
              fallback={
                <SmartImage
                  imageKey="heroSpiritual"
                  alt="AstroLogical Solutions™ curated collection of Rudraksha, natural gemstones, shankh, yantra, and brass puja essentials"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              }
            >
              <HeroSanctuary3D />
            </Suspense>

            {/* Soft centered radial cream wash so centered serif + italic terracotta headline reads effortlessly */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(253,251,245,0.9)_0%,rgba(253,251,245,0.58)_48%,rgba(253,251,245,0.14)_100%)]"
            />

            <div className="pointer-events-none relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-10 lg:px-12 py-12 sm:py-16 flex flex-col items-center justify-center text-center">
              <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-3.5">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-[#C8A756] text-[#1E160E] font-label text-[10px] font-bold uppercase tracking-[0.09em]">
                    AstroLogical Solutions™
                  </span>
                  <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#5E5247] font-semibold">
                    Vedic &amp; Sacred Studio
                  </span>
                </div>
                <h1 className="font-headline text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.03] font-medium text-[#221C18] tracking-[-0.015em] text-center">
                  {heroConfig.headline || (
                    <>
                      Vedic astrology, guidance
                      <br />
                      <em className="italic font-normal text-[#8B4726]">&amp; sacred solutions.</em>
                    </>
                  )}
                </h1>
                <p className="font-body text-[14px] sm:text-[15px] text-[#4A423C] leading-relaxed max-w-lg text-center mx-auto">
                  {heroConfig.description || t('heroDesc')}
                </p>
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
                    className="rounded-full bg-[#221C18]/90 hover:bg-[#8B4726] text-white px-6 py-3 font-label text-[11.5px] font-semibold uppercase tracking-[0.07em] shadow-[0_4px_16px_-6px_rgba(34,28,24,0.25)] transition-colors cursor-pointer"
                  >
                    {heroConfig.primaryCtaLabel || 'EXPLORE CONSULTATIONS'} →
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('shop')}
                    className="rounded-full bg-white hover:bg-[#8B4726] text-[#221C18] hover:text-white border border-[#DED4C3] hover:border-[#8B4726] px-5 py-3 font-label text-[11.5px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    {heroConfig.secondaryCtaLabel || 'SHOP COLLECTIONS'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 2. Exact Screenshot 230213 Cream Trust Marquee Strip with ✦ Diamond Stars */}
      <TrustMarqueeStrip />

      {/* 2b. Business-First Astrology Services & Digital Tools Spotlight */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-7">
        <div className="text-center max-w-2xl mx-auto">
          <span className="font-label text-[10.5px] uppercase tracking-[0.14em] text-[#8B4726] font-semibold block">
            Astrology Expertise &amp; Guidance
          </span>
          <h2 className="font-headline text-[26px] sm:text-[34px] leading-tight font-medium text-[#221C18] mt-1">
            Personal Consultations, Tools &amp; <em className="italic font-normal text-[#8B4726]">Vedic Wisdom</em>
          </h2>
          <p className="font-body text-[13.5px] sm:text-[14.5px] text-[#625B54] mt-2 leading-relaxed">
            Begin with your birth chart, numerology profile, or Vastu alignment — before choosing any spiritual product.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {(
            [
              {
                eyebrow: '1-on-1 Advisory',
                title: 'Personal Consultations',
                desc: 'Speak with our Acharya Desk on career, marriage, Dasha timing, and personalized remedies.',
                cta: 'Book Session',
                icon: 'self_improvement',
                action: () => navigate('astrology', { consultationService: 'Astrology' }),
              },
              {
                eyebrow: 'Lahiri Ayanamsa Tool',
                title: 'Free Kundali Maker',
                desc: 'Generate your North Indian Lagna chart, Moon sign, Nakshatra, planetary table, and PDF report.',
                cta: 'Generate Chart',
                icon: 'auto_awesome',
                action: () => navigate('kundali'),
              },
              {
                eyebrow: 'Ank Jyotish Tool',
                title: 'Numerology & Mobile Ank',
                desc: 'Explore Mulank, Bhagyank, and mobile digit totals paired with practical planetary guidance.',
                cta: 'Open Calculator',
                icon: 'pin',
                action: () => navigate('numerology'),
              },
              {
                eyebrow: 'Spatial Alignment',
                title: 'Vastu Solutions',
                desc: 'Directional harmony reviews for homes, offices, and sacred spaces with grounded remedies.',
                cta: 'Explore Vastu',
                icon: 'explore',
                action: () => navigate('vastu'),
              },
            ] as const
          ).map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={card.action}
              className="group text-left bg-[#FDFBF5] hover:bg-white border border-[#E8E0D4] hover:border-[#8B4726] rounded-[14px] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-[10px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
                    {card.eyebrow}
                  </span>
                  <span
                    className="material-symbols-outlined text-[20px] text-[#8B4726]/80 group-hover:text-[#8B4726]"
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                </div>
                <h3 className="font-headline text-[20px] font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors leading-snug">
                  {card.title}
                </h3>
                <p className="font-body text-[12.5px] text-[#625B54] leading-relaxed">{card.desc}</p>
              </div>
              <span className="font-label text-[11.5px] font-semibold text-[#221C18] group-hover:text-[#8B4726] underline underline-offset-4">
                {card.cta} →
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 font-label text-[11.5px] text-[#5E5247]">
          <button
            type="button"
            onClick={() => navigate('navagraha')}
            className="hover:text-[#8B4726] underline underline-offset-4 cursor-pointer"
          >
            Navagraha Guide →
          </button>
          <button
            type="button"
            onClick={() => navigate('solar-system')}
            className="hover:text-[#8B4726] underline underline-offset-4 cursor-pointer"
          >
            Interactive 3D Solar System →
          </button>
          <button
            type="button"
            onClick={() => navigate('journal')}
            className="hover:text-[#8B4726] underline underline-offset-4 cursor-pointer"
          >
            Astrology Knowledge Journal →
          </button>
          <button
            type="button"
            onClick={() => navigate('product-on-demand')}
            className="hover:text-[#8B4726] underline underline-offset-4 cursor-pointer"
          >
            Custom / Product on Demand →
          </button>
        </div>
      </section>

      {/* 2c. Scheduled Promotional Banners Managed Live in Admin CMS */}
      {activeBanners.length > 0 && (
        <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 flex flex-col gap-4">
          <div className={`grid grid-cols-1 ${activeBanners.length > 1 ? 'md:grid-cols-2' : ''} gap-4`}>
            {activeBanners.map((ban) => (
              <div
                key={ban.id}
                className="relative overflow-hidden rounded-[16px] border border-[#E8E0D4] bg-[#221C18] min-h-[168px] flex items-center"
              >
                <SmartImage
                  imageKey={ban.imageKey}
                  alt={ban.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#221C18]/90 via-[#221C18]/65 to-[#221C18]/25"
                />
                <div className="relative z-10 p-6 sm:p-7 flex flex-col items-start gap-2 text-white max-w-lg">
                  <span className="font-label text-[10px] uppercase tracking-[0.12em] text-[#C3A362] font-semibold">
                    Featured Highlight
                  </span>
                  <h3 className="font-headline text-[21px] sm:text-[24px] leading-snug font-medium">
                    {ban.title}
                  </h3>
                  {ban.subtitle && (
                    <p className="font-body text-[12.5px] text-[#EDE6DA] leading-relaxed">{ban.subtitle}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(ban.ctaRoute)}
                    className="mt-1 rounded-full bg-white hover:bg-[#8B4726] text-[#221C18] hover:text-white px-4 py-2 font-label text-[11px] font-semibold uppercase tracking-[0.07em] transition-colors cursor-pointer"
                  >
                    {ban.ctaLabel} →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Exact Screenshot 230220 Italic Gold "Our Collections" Circular Gold-Ring Row */}
      <CircularCollectionsRow
        onSelectCategory={(cat) => navigate('shop', { categoryFilter: cat, subcategoryFilter: '' })}
      />

      {/* 4. Exact Screenshot 230220 "Our Bestsellers" Tall Portrait Showcase Carousel */}
      <BestsellersShowcaseCarousel
        products={bestSellers.length > 0 ? bestSellers : publishedProducts.slice(0, 6)}
        onViewAll={() => navigate('shop')}
        onOpenProduct={(productId) => navigate('product', { productId })}
      />

      {/* 5. Real Store Coupons Banner (Compact DB Offer Strip) */}
      <CouponBadgeStrip coupons={coupons} variant="banner" title="Available Offers" />

      {/* 6. Exact Screenshot 230228 Featured Products Carousel (Pill QUICK VIEW Cards) */}
      <FeaturedProductsCarousel
        title="Rare & Sacred Treasures"
        ctaLabel="VIEW ALL PRODUCTS"
        products={catalogProducts.length > 0 ? catalogProducts : publishedProducts.slice(0, 8)}
        wishlist={wishlist}
        getRating={getProductRating}
        getCouponHint={getCouponHintForProduct}
        onViewAll={() => navigate('shop')}
        onOpenProduct={(productId) => navigate('product', { productId })}
        onQuickView={(prod) => setQuickViewProduct(prod)}
        onToggleWishlist={(id) => toggleWishlist(id)}
        onAddToCart={(id) => addToCart(id)}
      />

      {/* 7. Exact Screenshot 230247 Framed 5-Step Horizontal Journey Card + 4-Pillar Trust Bar */}
      <HorizontalOriginJourneyCard />

      {/* 8. Exact Screenshot 230257 Asymmetric 3+2 Bento Grid ("Explore AstroLogical Solutions™") */}
      <ExploreCollectionsBento
        onNavigateShop={(opts) =>
          navigate('shop', {
            categoryFilter: opts?.categoryFilter ?? 'All',
            subcategoryFilter: '',
            featuredGroup: (opts?.featuredGroup || '') as '' | FeaturedGroupName,
          })
        }
      />

      {/* 4. Shop by Collection — Database Category Tiles */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-6 border-t border-[#F0EAE0]">
        <div className="flex flex-col items-center justify-center text-center gap-2.5 border-b border-[#E8E0D4] pb-4">
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
              Collections
            </span>
            <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
              {t('catHeading')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { categoryFilter: 'All', subcategoryFilter: '' })}
            className="font-label text-[12px] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categoryCards.map(({ cat, count, repImage, imageKey }) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { categoryFilter: cat.id, subcategoryFilter: '' })}
              className="group flex flex-col items-center text-center gap-2.5 cursor-pointer"
            >
              <div className="w-full aspect-square bg-[#F7F4EE] border border-[#EAE4DA] overflow-hidden">
                <SmartImage
                  imageKey={imageKey}
                  src={repImage}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <h3 className="font-title text-[13.5px] font-semibold text-[#221C18] group-hover:text-[#8B4726] transition-colors">
                  {cat.label}
                </h3>
                <span className="font-body text-[11px] text-[#625B54] tabular-nums">
                  {count > 0 ? `${count} ${count === 1 ? 'product' : 'products'}` : 'Explore'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Bestselling Collection */}
      {bestSellers.length > 0 && (
        <section className="w-full bg-[#FDFBF5] border-y border-[#E8E0D4] py-12">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            <div className="flex flex-col items-center justify-center text-center gap-2.5 border-b border-[#E8E0D4] pb-4">
              <div>
                <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
                  Customer Favorites
                </span>
                <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
                  {t('bestSellers')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="font-label text-[12px] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('exploreAll')} →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {bestSellers.map((prod) => {
                const rating = getProductRating(prod.id);
                return (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWished={wishlist.includes(prod.id)}
                    ratingAvg={rating.avg}
                    ratingCount={rating.count}
                    couponHint={getCouponHintForProduct(prod)}
                    onOpen={() => navigate('product', { productId: prod.id })}
                    onQuickView={() => setQuickViewProduct(prod)}
                    onToggleWishlist={() => toggleWishlist(prod.id)}
                    onAddToCart={() => addToCart(prod.id)}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6. Featured Curated Groups (PRD R06 4 Image-Led Tiles) */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-6">
        <div className="text-center max-w-xl mx-auto">
          <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
            Signature Ranges
          </span>
          <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
            Explore Curated Spiritual Lines
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {curatedGroups.map((grp) => {
            const grpCount = publishedProducts.filter((p) => p.featuredGroup === grp.group).length;
            return (
              <button
                key={grp.group}
                type="button"
                onClick={() => navigate('shop', { categoryFilter: 'All', featuredGroup: grp.group })}
                className="group relative aspect-[4/5] overflow-hidden bg-[#221C18] text-left cursor-pointer"
              >
                <SmartImage
                  imageKey={grp.imageKey}
                  alt={grp.group}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1E1915]/90 via-[#1E1915]/35 to-transparent"
                />
                <div className="relative z-10 h-full p-5 flex flex-col justify-end gap-1 text-white">
                  <span className="font-label text-[10.5px] uppercase tracking-[0.1em] text-[#C3A362] font-semibold">
                    {grp.label}
                  </span>
                  <h3 className="font-headline text-[22px] leading-snug font-semibold">{grp.group}</h3>
                  <p className="font-body text-[12px] text-[#E8E0D4] leading-snug">{grp.desc}</p>
                  <span className="font-label text-[11.5px] text-white underline underline-offset-4 pt-1.5">
                    {grpCount > 0 ? `Shop ${grpCount} items` : 'Explore Collection'} →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Complete Product Catalogue (Tabbed Filter Grid) */}
      <section className="w-full bg-white border-t border-[#E8E0D4] py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3.5">
            <div>
              <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
                Store Catalogue
              </span>
              <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
                Featured Products
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 border-b border-[#E8E0D4] w-full max-w-2xl">
              <button
                type="button"
                onClick={() => setActiveCollectionTab('All')}
                className={`pb-2.5 px-1 font-label text-[12.5px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${
                  activeCollectionTab === 'All'
                    ? 'border-[#221C18] text-[#221C18] font-semibold'
                    : 'border-transparent text-[#625B54] hover:text-[#221C18]'
                }`}
              >
                All
              </button>
              {populatedTabs.map((catId) => (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveCollectionTab(catId)}
                  className={`pb-2.5 px-1 font-label text-[12.5px] whitespace-nowrap transition-colors border-b-2 -mb-px cursor-pointer ${
                    activeCollectionTab === catId
                      ? 'border-[#221C18] text-[#221C18] font-semibold'
                      : 'border-transparent text-[#625B54] hover:text-[#221C18]'
                  }`}
                >
                  {catId}
                </button>
              ))}
            </div>
          </div>

          {backendStatus === 'loading' && publishedProducts.length === 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="aspect-[4/5] bg-[#F2EDE4] animate-pulse" />
              ))}
            </div>
          ) : catalogProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {catalogProducts.map((prod) => {
                const rating = getProductRating(prod.id);
                return (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWished={wishlist.includes(prod.id)}
                    ratingAvg={rating.avg}
                    ratingCount={rating.count}
                    couponHint={getCouponHintForProduct(prod)}
                    onOpen={() => navigate('product', { productId: prod.id })}
                    onQuickView={() => setQuickViewProduct(prod)}
                    onToggleWishlist={() => toggleWishlist(prod.id)}
                    onAddToCart={() => addToCart(prod.id)}
                  />
                );
              })}
            </div>
          ) : (
            <p className="font-body text-[13.5px] text-[#625B54] py-8 text-center">
              No published products in this collection yet.
            </p>
          )}

          <div className="flex justify-center pt-2">
            <GlassButton variant="outline" size="lg" onClick={() => navigate('shop')}>
              {t('browseAll')} Products
            </GlassButton>
          </div>
        </div>
      </section>

      {/* 8. Distinct New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 pt-4 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4 border-b border-[#E8E0D4] pb-3.5">
            <div>
              <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold block">
                Recently Added
              </span>
              <h2 className="font-headline text-[26px] sm:text-[32px] leading-tight font-semibold text-[#221C18] mt-0.5">
                {t('newArrivals')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="font-label text-[12px] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Store →
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {newArrivals.map((prod) => {
              const rating = getProductRating(prod.id);
              return (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  isWished={wishlist.includes(prod.id)}
                  ratingAvg={rating.avg}
                  ratingCount={rating.count}
                  couponHint={getCouponHintForProduct(prod)}
                  onOpen={() => navigate('product', { productId: prod.id })}
                  onQuickView={() => setQuickViewProduct(prod)}
                  onToggleWishlist={() => toggleWishlist(prod.id)}
                  onAddToCart={() => addToCart(prod.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* 8B. 1:1 Reference Comparison — Natural vs Treated (Screenshot 225417) */}
      <AuthenticVsTreatedSection />

      {/* 9. Integrated Astrology Solutions & Free Kundali Maker */}
      <section className="w-full bg-[#FDFBF5] border-y border-[#E8E0D4] py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden border border-[#E8E0D4] aspect-[4/3] bg-[#F2EDE4]">
              <SmartImage
                imageKey="editorialGuidance"
                alt="Traditional brass compass and Vedic journal representing astrology, numerology, and Vastu guidance"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
                Vaidik Vidhya Guidance
              </span>
              <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight font-semibold text-[#221C18] mt-1">
                Personal Guidance Alongside Astrology Solutions
              </h2>
              <p className="font-body text-[14px] text-[#625B54] leading-relaxed mt-2 max-w-2xl">
                Unsure which gemstone, Rudraksha, or Vastu remedy suits you? Use our free birth chart tool or book a
                personal consultation before choosing your product.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    title: 'Personal Consultations',
                    desc: 'One-to-one Vedic sessions for life, career, and remedy clarity.',
                    action: () => navigate('astrology', { consultationService: 'Astrology' }),
                  },
                  {
                    title: 'Free Birth Chart (Kundali)',
                    desc: 'Generate a clean Lahiri Ayanamsa chart and downloadable PDF.',
                    action: () => navigate('kundali'),
                  },
                  {
                    title: 'Numerology Guidance',
                    desc: 'Thoughtful Mulank, name, and mobile number consultations.',
                    action: () => navigate('numerology', { consultationService: 'Numerology' }),
                  },
                  {
                    title: 'Vastu Solutions',
                    desc: 'Practical home and workspace alignment without demolition.',
                    action: () => navigate('vastu', { consultationService: 'Vastu' }),
                  },
                ]
              ).map((svc) => (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  className="bg-white border border-[#E8E0D4] p-4 text-left hover:border-[#8B4726] transition-colors flex flex-col gap-1 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[13.5px] font-semibold text-[#221C18] group-hover:text-[#8B4726]">
                      {svc.title}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#9A9086] group-hover:text-[#8B4726]">
                      arrow_forward
                    </span>
                  </div>
                  <span className="font-body text-[12px] text-[#625B54] leading-relaxed">{svc.desc}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <GlassButton
                variant="primary"
                size="md"
                onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
              >
                Explore Astrology Solutions →
              </GlassButton>
              <GlassButton
                variant="outline"
                size="md"
                onClick={() => navigate('kundali')}
              >
                Free Kundali Maker
              </GlassButton>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Why Choose AstroLogical Solutions™ + Founder Story */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-9">
        <div className="flex flex-col items-center text-center gap-3 border-b border-[#E8E0D4] pb-5">
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              Our Standards
            </span>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight font-semibold text-[#221C18] mt-1">
              Why Choose<br />
              AstroLogical Solutions™
            </h2>
          </div>
          <ConfiguredCouriersRow label="Delivery Partners" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {whyChooseUs
            .filter((w) => w.visible)
            .slice(0, 6)
            .map((w) => (
              <div key={w.id} className="flex items-start gap-3">
                <span className="w-9 h-9 bg-[#F7F4EE] border border-[#E8E0D4] text-[#8B4726] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {w.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className="font-title text-[14px] font-semibold text-[#221C18]">{w.title}</h3>
                  <p className="font-body text-[12px] text-[#625B54] leading-relaxed">{w.description}</p>
                </div>
              </div>
            ))}
        </div>

        {/* Calm Founder & Brand Story Strip */}
        <div className="bg-[#FDFBF5] border border-[#E8E0D4] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-1.5">
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              About AstroLogical Solutions™
            </span>
            <h3 className="font-headline text-[24px] sm:text-[28px] font-semibold text-[#221C18] leading-snug">
              Rooted in Tradition, Presented with Clarity
            </h3>
            <p className="font-body text-[13.5px] text-[#625B54] leading-relaxed">
              Founded by Maniesh RK Sharma in Muzaffarnagar, Uttar Pradesh, AstroLogical Solutions™ brings together
              traditional Vedic guidance and honestly described spiritual products — with transparent MRP, GST billing,
              and pan-India delivery.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <GlassButton variant="outline" size="md" onClick={() => navigate('about')}>
              Learn About Us
            </GlassButton>
            <GlassButton variant="primary" size="md" onClick={() => navigate('contact')}>
              Contact Support
            </GlassButton>
          </div>
        </div>
      </section>

      {/* 11. 1:1 Reference Reviews Carousel (Real DB Approved Reviews — Screenshot 225442) */}
      <ReviewsCarouselSection
        reviews={approvedReviews}
        avgRating={avgRating}
        settings={settings}
        onWriteReviewFallback={() => navigate('shop')}
      />

      {/* 12. 1:1 Reference Editorial Blogs Section with Terracotta VIEW MORE CTA (Screenshot 225449) */}
      <EditorialBlogsSection
        articles={liveArticles}
        onNavigate={(r, opts) => navigate(r, opts)}
      />

      {/* 12B. 1:1 Reference Follow On Instagram Reel Strip (Screenshot 225454) */}
      <SocialInstagramCarousel
        instagramUrl={undefined}
        onExploreShop={() => navigate('shop')}
      />

      {/* 13. Newsletter & Custom Request Strip */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleNewsSubmit}
          className="lg:col-span-7 bg-[#FDFBF5] border border-[#E8E0D4] p-6 md:p-7 flex flex-col justify-between gap-3.5"
        >
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#8B4726] font-semibold">
              Stay Informed
            </span>
            <h2 className="font-headline text-[24px] font-semibold text-[#221C18] mt-0.5">
              New Arrivals &amp; Seasonal Offers
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 min-w-0">
              <GlassInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
              />
            </div>
            <GlassButton type="submit" variant="primary" size="md">
              Subscribe
            </GlassButton>
          </div>
          <label className="inline-flex items-center gap-2 text-[11.5px] font-body text-[#625B54] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="rounded border-[#C8BEB0] accent-[#8B4726]"
            />
            <span>Send occasional product updates and offers (unsubscribe anytime).</span>
          </label>
          {newsFeedback && (
            <p className={`font-mono text-[11.5px] ${newsFeedback.ok ? 'text-[#5A8759]' : 'text-[#B23F2D]'}`}>
              {newsFeedback.msg}
            </p>
          )}
        </form>

        <div className="lg:col-span-5 bg-[#221C18] text-[#FDFBF5] p-6 md:p-7 flex flex-col justify-between items-center text-center gap-4">
          <div>
            <span className="font-label text-[10.5px] uppercase tracking-[0.12em] text-[#C3A362] font-semibold">
              Bespoke Sourcing
            </span>
            <h2 className="font-headline text-[24px] font-semibold text-white mt-0.5">
              Custom Orders &amp; Consultations
            </h2>
            <p className="font-body text-[12.5px] text-[#CBC3B8] mt-1.5 leading-relaxed">
              Request a specific gemstone, custom mala, or curated puja kit — or schedule a personal session.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            <GlassButton variant="gold" size="md" onClick={() => navigate('product-on-demand')}>
              {t('productOnDemand')}
            </GlassButton>
            <GlassButton
              variant="dark-glass"
              size="md"
              onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
            >
              {t('bookConsultation')}
            </GlassButton>
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </StorefrontLayout>
  );
};
