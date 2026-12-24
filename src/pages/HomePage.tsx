import React, { Suspense, useMemo, useState } from 'react';
import { ConfiguredCouriersRow } from '../components/CourierLogos';
import { SmartImage } from '../components/SmartImage';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { ProductCard } from '../components/ui/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { ImageKey, ProductCategory } from '../types/store';

const HeroCelestial3D = React.lazy(() => import('../components/HeroCelestial3D'));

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
    wishlist,
    heroConfig,
    whyChooseUs,
    settings,
    subscribeNewsletter,
    navigate,
    addToCart,
    toggleWishlist,
    backendStatus,
  } = useStore();

  const [activeCollectionTab, setActiveCollectionTab] = useState<'All' | ProductCategory>('All');
  const [heroArrivalTab, setHeroArrivalTab] = useState<'new' | ProductCategory>('new');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [newsFeedback, setNewsFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.publishStatus === 'published'),
    [products]
  );

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );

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

  // Spread "All" view across categories so visitors immediately see an integrated spiritual range
  const featuredProducts = useMemo(() => {
    if (activeCollectionTab !== 'All') {
      return publishedProducts.filter((p) => p.category === activeCollectionTab).slice(0, 8);
    }
    const picked: typeof publishedProducts = [];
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

  // Honest Best Sellers (PRD R04): Automatic from non-cancelled order sales OR Admin-curated manual mode
  const flaggedBestSellers = useMemo(() => {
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
    return publishedProducts.filter((p) => p.isBestSeller).slice(0, 4);
  }, [publishedProducts, orders, bestSellerMode]);

  // Distinct New Arrivals (exclude items already shown in Best Sellers strip)
  const newArrivals = useMemo(() => {
    const seen = new Set(flaggedBestSellers.map((p) => p.id));
    const flagged = publishedProducts.filter((p) => p.isNewArrival && !seen.has(p.id));
    return flagged.slice(0, 4);
  }, [publishedProducts, flaggedBestSellers]);

  // Hero Right-Column New Arrivals Tab products
  const heroArrivalPool = useMemo(() => {
    if (heroArrivalTab !== 'new') {
      return publishedProducts.filter((p) => p.category === heroArrivalTab).slice(0, 4);
    }
    const flagged = publishedProducts.filter((p) => p.isNewArrival);
    if (flagged.length >= 4) return flagged.slice(0, 4);
    const seen = new Set(flagged.map((p) => p.id));
    const filled = [...flagged];
    for (const p of publishedProducts) {
      if (filled.length >= 4) break;
      if (!seen.has(p.id)) {
        filled.push(p);
        seen.add(p.id);
      }
    }
    return filled;
  }, [publishedProducts, heroArrivalTab]);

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

  return (
    <StorefrontLayout>
      {/* 1. Sober Product-First Hero (Warm Ivory Daylight Editorial) */}
      {heroConfig.visible && (
        <section className="relative bg-[#F7F5F0] border-b border-[#E5E2DA] overflow-hidden">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[460px] lg:min-h-[520px]">
            {/* Left Copy Column (Centered Content, CTAs & Ambient 3D Celestial Background) */}
            <div className="lg:col-span-5 relative overflow-hidden flex items-center justify-center">
              {/* Ambient 3D Brass Armillary & Orbiting Gems */}
              <Suspense fallback={null}>
                <HeroCelestial3D className="absolute inset-0 w-full h-full z-0 opacity-85" />
              </Suspense>
              {/* Soft feathered veil preserves crisp text contrast while keeping the luxury gold Zodiac dial vivid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba(247,245,240,0.52)_0%,rgba(247,245,240,0.18)_46%,transparent_78%)]"
              />

              <div className="relative z-10 px-5 sm:px-8 lg:px-10 py-12 lg:py-16 flex flex-col items-center text-center justify-center gap-5 mx-auto max-w-xl w-full">
                <h1 className="font-display text-[34px] sm:text-[42px] lg:text-[46px] leading-[1.14] font-bold tracking-[-0.01em] text-center bg-gradient-to-r from-[#0C1317] via-[#003F47] to-[#4A3510] bg-clip-text text-transparent [filter:drop-shadow(0_1px_2px_rgba(255,255,255,0.95))_drop-shadow(0_0_18px_rgba(255,255,255,0.88))]">
                  {t('heroTitle')}
                </h1>

                <p className="font-body text-[15px] sm:text-base text-[#4F5A60] leading-relaxed max-w-md mx-auto text-center">
                  {t('heroDesc')}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
                  <GlassButton
                    variant="primary"
                    size="lg"
                    rounded="lg"
                    onClick={() => navigate('shop')}
                  >
                    {t('shopAll')}
                  </GlassButton>
                  <GlassButton
                    variant="outline"
                    size="lg"
                    rounded="lg"
                    onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
                  >
                    {t('freeKundali')}
                  </GlassButton>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 text-xs font-body text-[#5E6A70]">
                  {publishedProducts.length > 0 && (
                    <>
                      <span className="tabular-nums">{publishedProducts.length} Products</span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>Transparent GST Billing</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setInfoModalOpen(true)}
                    className="text-[#006874] hover:underline cursor-pointer"
                  >
                    {t('freeBenefitsLink')}
                  </button>
                </div>
              </div>
            </div>

            {/* Right New Arrivals Showcase Tab */}
            <div className="lg:col-span-7 p-5 sm:p-7 lg:p-9 flex flex-col justify-center gap-4 border-t lg:border-t-0 lg:border-l border-[#E5E2DA] bg-[#FAF9F6]/75">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] pb-3.5">
                <div>
                  <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                    Freshly Curated
                  </span>
                  <h2 className="font-headline text-[24px] sm:text-[28px] leading-tight text-[#172126]">
                    {t('newArrivals')}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHeroArrivalTab('new')}
                    className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer ${
                      heroArrivalTab === 'new'
                        ? 'bg-[#172126] text-white'
                        : 'bg-white text-[#4F5A60] border border-[#E5E2DA] hover:border-[#006874] hover:text-[#006874]'
                    }`}
                  >
                    {t('newArrivals')}
                  </button>
                  {populatedTabs.slice(0, 2).map((catId) => (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setHeroArrivalTab(catId)}
                      className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer ${
                        heroArrivalTab === catId
                          ? 'bg-[#172126] text-white'
                          : 'bg-white text-[#4F5A60] border border-[#E5E2DA] hover:border-[#006874] hover:text-[#006874]'
                      }`}
                    >
                      {catId}
                    </button>
                  ))}
                  <GlassButton
                    variant="outline"
                    size="xs"
                    rounded="lg"
                    onClick={() => navigate('shop')}
                  >
                    View All →
                  </GlassButton>
                </div>
              </div>

              {backendStatus === 'loading' && heroArrivalPool.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="h-28 rounded-xl bg-[#EFECE5] animate-pulse" />
                  ))}
                </div>
              ) : heroArrivalPool.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {heroArrivalPool.map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => navigate('product', { productId: prod.id })}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate('product', { productId: prod.id });
                        }
                      }}
                      className="group bg-white rounded-xl border border-[#E5E2DA] hover:border-[#006874]/65 hover:shadow-[0_12px_26px_-16px_rgba(23,33,38,0.2)] transition-all p-3 flex items-center gap-3.5 cursor-pointer text-left"
                    >
                      <div className="w-20 h-20 sm:w-[88px] sm:h-[88px] rounded-lg overflow-hidden bg-[#F5F3EE] shrink-0 relative">
                        <SmartImage
                          imageKey={prod.imageKey}
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {prod.isNewArrival && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#172126]/85 text-[#E8C87A] font-label text-[9px] uppercase tracking-wider font-semibold">
                            New
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                        <div>
                          <p className="font-label text-[10px] uppercase tracking-[0.08em] text-[#006874] font-semibold truncate">
                            {prod.category}
                          </p>
                          <h3 className="font-title text-[14px] font-semibold text-[#172126] group-hover:text-[#006874] line-clamp-1 mt-0.5">
                            {prod.name}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono text-sm font-semibold text-[#172126] tabular-nums">
                            ₹{prod.price.toLocaleString('en-IN')}
                          </span>
                          <GlassButton
                            variant="primary"
                            size="xs"
                            rounded="lg"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(prod.id);
                            }}
                          >
                            Add
                          </GlassButton>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="font-body text-sm text-[#5E6A70] py-8 text-center">
                  New arrivals will appear here once published.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. Shop by Category — Real Database Collections */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] pb-5">
          <div className="text-left">
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold block">
              Explore Collections
            </span>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight text-[#172126] mt-1">
              {t('catHeading')}
            </h2>
          </div>
          <GlassButton
            variant="outline"
            size="md"
            rounded="lg"
            onClick={() => navigate('shop', { categoryFilter: 'All', subcategoryFilter: '' })}
            className="self-start sm:self-auto"
          >
            {t('viewAllProducts')} →
          </GlassButton>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {categoryCards.map(({ cat, count, repImage, imageKey }) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { categoryFilter: cat.id, subcategoryFilter: '' })}
              className="group bg-white rounded-xl border border-[#E5E2DA] overflow-hidden text-left hover:border-[#006874]/60 hover:shadow-[0_12px_28px_-16px_rgba(23,33,38,0.16)] transition-all flex flex-col cursor-pointer"
            >
              <div className="relative overflow-hidden aspect-[4/3] w-full bg-[#F5F3EE]">
                <SmartImage
                  imageKey={imageKey}
                  src={repImage}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                />
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-title text-[15px] font-semibold text-[#172126] group-hover:text-[#006874] truncate">
                    {cat.label}
                  </h3>
                  <span className="font-body text-xs text-[#5E6A70] tabular-nums">
                    {count > 0 ? `${count} ${count === 1 ? 'item' : 'items'}` : 'Explore collection'}
                  </span>
                </div>
                <span className="material-symbols-outlined text-[18px] text-[#7B8488] group-hover:text-[#006874] shrink-0 transition-colors">
                  arrow_forward
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Featured Products — Immediate Balanced Catalogue Showcase */}
      <section className="bg-white border-y border-[#E5E2DA] py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-7">
          <div className="flex flex-col items-center text-center gap-4 border-b border-[#ECE9E2] pb-5">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                Product Catalogue
              </span>
              <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight text-[#172126] mt-1">
                Featured Products
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-full">
              <button
                type="button"
                onClick={() => setActiveCollectionTab('All')}
                className={`px-3 py-1.5 rounded-md font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCollectionTab === 'All'
                    ? 'bg-[#172126] text-white'
                    : 'text-[#4F5A60] hover:bg-[#F5F3EE] hover:text-[#172126]'
                }`}
              >
                All
              </button>
              {populatedTabs.map((catId) => (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveCollectionTab(catId)}
                  className={`px-3 py-1.5 rounded-md font-label text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeCollectionTab === catId
                      ? 'bg-[#172126] text-white'
                      : 'text-[#4F5A60] hover:bg-[#F5F3EE] hover:text-[#172126]'
                  }`}
                >
                  {catId}
                </button>
              ))}
            </div>
          </div>

          {/* PRD R06 Four Curated Featured Groups */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {(
              [
                {
                  group: 'Premium Rudraksh' as const,
                  badge: 'Sacred Origin',
                  desc: 'Soft X-Ray verified 1–24 Mukhi Nepal & Indonesian beads.',
                },
                {
                  group: 'Special Gemstone Bracelets' as const,
                  badge: 'Wrist Sized',
                  desc: 'S / M / L / XL & custom-fitted healing gemstone bracelets.',
                },
                {
                  group: 'Exclusive Pooja Products' as const,
                  badge: 'Altar Crafts',
                  desc: 'Panchdhatu yantras, sphatik & brass ritual essentials.',
                },
                {
                  group: 'AMMOGH™ Premium Collection' as const,
                  badge: 'Signature Line',
                  desc: 'Collector-grade hallmarked gold & rare certified editions.',
                },
              ]
            ).map((grp) => {
              const grpCount = publishedProducts.filter((p) => p.featuredGroup === grp.group).length;
              return (
                <button
                  key={grp.group}
                  type="button"
                  onClick={() => navigate('shop', { categoryFilter: 'All', featuredGroup: grp.group })}
                  className="group rounded-xl border border-[#E5E2DA] bg-[#FAF9F6] hover:bg-white hover:border-[#006874]/60 hover:shadow-xs p-4 text-left transition-all flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded bg-[#006874]/10 text-[#006874] font-label text-[10px] uppercase tracking-wider font-semibold">
                      {grp.badge}
                    </span>
                    <h3 className="font-title text-[15px] font-semibold text-[#172126] group-hover:text-[#006874] mt-2">
                      {grp.group}
                    </h3>
                    <p className="font-body text-xs text-[#5E6A70] mt-1 leading-relaxed">{grp.desc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#ECE9E2] text-xs font-label font-semibold text-[#006874]">
                    <span>{grpCount > 0 ? `${grpCount} ${grpCount === 1 ? 'item' : 'items'}` : 'View collection'}</span>
                    <span>→</span>
                  </div>
                </button>
              );
            })}
          </div>

          {backendStatus === 'loading' && publishedProducts.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="h-80 rounded-xl bg-[#F5F3EE] animate-pulse" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredProducts.map((prod) => {
                const rating = getProductRating(prod.id);
                return (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    isWished={wishlist.includes(prod.id)}
                    ratingAvg={rating.avg}
                    ratingCount={rating.count}
                    onOpen={() => navigate('product', { productId: prod.id })}
                    onToggleWishlist={() => toggleWishlist(prod.id)}
                    onAddToCart={() => addToCart(prod.id)}
                  />
                );
              })}
            </div>
          ) : (
            <p className="font-body text-sm text-[#5E6A70] py-6">
              No published products in this collection yet.
            </p>
          )}

          <div className="flex justify-center pt-2">
            <GlassButton variant="outline" size="md" rounded="lg" onClick={() => navigate('shop')}>
              {t('browseAll')} Products
            </GlassButton>
          </div>
        </div>
      </section>

      {/* 4. Best Sellers — Strictly Rendered Only When Genuine Flagged Data Exists */}
      {flaggedBestSellers.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E2DA] pb-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                Curated Highlights
              </span>
              <h2 className="font-headline text-[30px] sm:text-[34px] leading-tight text-[#172126] mt-1">
                {t('bestSellers')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="font-label text-xs font-semibold text-[#006874] hover:underline self-start sm:self-auto cursor-pointer"
            >
              {t('exploreAll')} →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {flaggedBestSellers.map((prod) => {
              const rating = getProductRating(prod.id);
              return (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  isWished={wishlist.includes(prod.id)}
                  ratingAvg={rating.avg}
                  ratingCount={rating.count}
                  onOpen={() => navigate('product', { productId: prod.id })}
                  onToggleWishlist={() => toggleWishlist(prod.id)}
                  onAddToCart={() => addToCart(prod.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* 5. New Arrivals — Rendered Only When Distinct Flagged Items Exist */}
      {newArrivals.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-14 flex flex-col gap-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E2DA] pb-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                Recently Added
              </span>
              <h2 className="font-headline text-[30px] sm:text-[34px] leading-tight text-[#172126] mt-1">
                {t('newArrivals')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="font-label text-xs font-semibold text-[#006874] hover:underline self-start sm:self-auto cursor-pointer"
            >
              View Store →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newArrivals.map((prod) => {
              const rating = getProductRating(prod.id);
              return (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  isWished={wishlist.includes(prod.id)}
                  ratingAvg={rating.avg}
                  ratingCount={rating.count}
                  onOpen={() => navigate('product', { productId: prod.id })}
                  onToggleWishlist={() => toggleWishlist(prod.id)}
                  onAddToCart={() => addToCart(prod.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Integrated Astrology Solutions (Calm Editorial Band, Zero Technical Jargon) */}
      <section className="bg-[#F3F1EC] border-y border-[#E5E2DA] py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#DFDBD2] aspect-[4/3] bg-[#EAE7E0]">
              <SmartImage
                imageKey="editorialGuidance"
                alt="Minimalist brass compass and notebook representing astrology, numerology, and Vastu consultations"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                Vaidik Vidhya Services
              </span>
              <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight text-[#172126] mt-1">
                Personal Guidance Alongside{' '}
                <span className="text-[#006874] underline decoration-[#E8C87A] decoration-2 underline-offset-4">
                  Astrology Solutions
                </span>
              </h2>
              <p className="font-body text-[15px] text-[#4F5A60] leading-relaxed mt-2 max-w-2xl">
                Unsure which gemstone, mala, or Vastu remedy fits your situation? Explore our straightforward guidance
                services and free birth chart tool before choosing a product.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {(
                [
                  {
                    title: 'Personal Consultations',
                    desc: 'One-to-one sessions for clarity on life, career, and suitable spiritual remedies.',
                    action: () => navigate('astrology', { consultationService: 'Astrology' }),
                  },
                  {
                    title: 'Free Birth Chart (Kundali)',
                    desc: 'Generate a clean birth chart summary and optional PDF copy in moments.',
                    action: () => navigate('kundali'),
                  },
                  {
                    title: 'Numerology Guidance',
                    desc: 'Thoughtful name, number, and personal alignment consultations.',
                    action: () => navigate('numerology', { consultationService: 'Numerology' }),
                  },
                  {
                    title: 'Vastu Solutions',
                    desc: 'Practical home and workspace balance advice without structural changes.',
                    action: () => navigate('vastu', { consultationService: 'Vastu' }),
                  },
                ]
              ).map((svc) => (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  className="bg-white rounded-xl border border-[#E5E2DA] p-4 text-left hover:border-[#006874]/60 hover:shadow-xs transition-all flex flex-col gap-1 cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[15px] font-semibold text-[#172126] group-hover:text-[#006874]">
                      {svc.title}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#7B8488] group-hover:text-[#006874]">
                      arrow_forward
                    </span>
                  </div>
                  <span className="font-body text-xs text-[#5E6A70] leading-relaxed">{svc.desc}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <GlassButton
                variant="primary"
                size="md"
                rounded="lg"
                onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
              >
                Explore Astrology Solutions →
              </GlassButton>
              <GlassButton
                variant="outline"
                size="md"
                rounded="lg"
                onClick={() => navigate('kundali')}
              >
                Free Kundali Maker
              </GlassButton>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Why Choose Us + Brand Introduction */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-10">
        <div className="flex flex-col items-center text-center gap-4 border-b border-[#E5E2DA] pb-6">
          <div>
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
              Our Standards
            </span>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight text-[#172126] mt-1">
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
              <div key={w.id} className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-lg bg-[#EAE7E0] text-[#006874] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                    {w.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-[15px] font-semibold text-[#172126]">{w.title}</h3>
                  <p className="font-body text-xs text-[#5E6A70] leading-relaxed">{w.description}</p>
                </div>
              </div>
            ))}
        </div>

        {/* Calm Brand Story Strip */}
        <div className="bg-white rounded-xl border border-[#E5E2DA] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-2">
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
              About AstroLogical Solutions™
            </span>
            <h3 className="font-headline text-[24px] sm:text-[26px] text-[#172126] leading-snug">
              Rooted in Tradition, Presented with Clarity
            </h3>
            <p className="font-body text-sm text-[#4F5A60] leading-relaxed">
              Founded by Maniesh RK Sharma in Muzaffarnagar, Uttar Pradesh, AstroLogical Solutions™ brings together
              traditional Vedic guidance and honestly described spiritual products — with transparent MRP, GST billing,
              and pan-India delivery.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <GlassButton variant="outline" size="md" rounded="lg" onClick={() => navigate('about')}>
              Learn About Us
            </GlassButton>
            <GlassButton variant="primary" size="md" rounded="lg" onClick={() => navigate('contact')}>
              Contact Support
            </GlassButton>
          </div>
        </div>
      </section>

      {/* 8. Verified Customer Reviews (ONLY shown when genuine approved reviews exist or Google review link configured) */}
      {(approvedReviews.length > 0 || settings.googleBusinessReviewUrl) && (
        <section className="bg-white border-t border-[#E5E2DA] py-14">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ECE9E2] pb-4">
              <div>
                <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
                  Customer Feedback
                </span>
                <h2 className="font-headline text-[30px] sm:text-[34px] leading-tight text-[#172126] mt-1">
                  Verified Reviews
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {avgRating && (
                  <span className="font-mono text-sm tabular-nums text-[#172126] font-semibold">
                    {avgRating} ★ · {approvedReviews.length} reviews
                  </span>
                )}
                {settings.googleBusinessReviewUrl && (
                  <a
                    href={settings.googleBusinessReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-4 py-2 font-label text-xs font-semibold text-[#006874] hover:border-[#006874] transition-colors"
                  >
                    <span>Review on Google</span>
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                  </a>
                )}
              </div>
            </div>

            {approvedReviews.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {approvedReviews.slice(0, 3).map((rev) => (
                  <article
                    key={rev.id}
                    className="bg-[#FAF9F6] rounded-xl border border-[#E5E2DA] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm text-[#8A6118] tabular-nums font-semibold">
                          {rev.ratingValue.toFixed(1)} ★
                        </span>
                        {rev.verifiedPurchase && (
                          <span className="font-label text-[11px] text-[#0D7A5F] font-semibold">Verified Buyer</span>
                        )}
                      </div>
                      <p className="font-body text-sm text-[#4F5A60] leading-relaxed">“{rev.comment}”</p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#5E6A70] pt-3 border-t border-[#E5E2DA]">
                      <span className="font-title text-sm text-[#172126]">{rev.customerName}</span>
                      <span className="font-mono">{rev.date}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 9. Educational Guides & Insights (Live Articles Only) */}
      {liveArticles.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col gap-7">
          <div className="flex flex-col items-center text-center gap-2 border-b border-[#E5E2DA] pb-5">
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
              Helpful Reading
            </span>
            <h2 className="font-headline text-[28px] sm:text-[34px] leading-tight text-[#172126]">
              {t('journalHeading')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {liveArticles.map((art) => (
              <article
                key={art.id}
                className="bg-white rounded-xl border border-[#E5E2DA] overflow-hidden flex flex-col hover:border-[#C8C3B8] transition-colors"
              >
                <div className="aspect-[16/9] bg-[#F5F3EE] overflow-hidden">
                  <SmartImage
                    imageKey={art.imageKey}
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[11px] uppercase tracking-[0.06em] text-[#006874] font-semibold">
                      {art.categoryLabel} · {art.readTime}
                    </span>
                    <h3 className="font-title text-[16px] font-semibold text-[#172126] line-clamp-2">{art.title}</h3>
                    <p className="font-body text-xs text-[#5E6A70] line-clamp-2 leading-relaxed">{art.excerpt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('article', { articleSlug: art.slug })}
                    className="self-start font-label text-xs font-semibold text-[#006874] hover:underline cursor-pointer"
                  >
                    {t('readArticle')} →
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="flex justify-center pt-1">
            <GlassButton variant="outline" size="md" rounded="lg" onClick={() => navigate('journal')}>
              {t('readAllArticles')} →
            </GlassButton>
          </div>
        </section>
      )}

      {/* 10. Newsletter & Custom Request Strip */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleNewsSubmit}
          className="lg:col-span-7 bg-white rounded-xl border border-[#E5E2DA] p-6 md:p-8 flex flex-col justify-between gap-4"
        >
          <div className="text-center lg:text-left">
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#006874] font-semibold">
              Stay Informed
            </span>
            <h2 className="font-headline text-[26px] text-[#172126] mt-1">
              New Arrivals &amp; Seasonal Updates
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 min-w-0">
              <GlassInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
              />
            </div>
            <GlassButton type="submit" variant="primary" size="md" rounded="lg">
              Subscribe
            </GlassButton>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-body text-[#5E6A70] cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="rounded border-[#C8C3B8] text-[#006874]"
            />
            <span>Send occasional product updates and offers (unsubscribe anytime).</span>
          </label>
          {newsFeedback && (
            <p className={`font-mono text-xs ${newsFeedback.ok ? 'text-success' : 'text-error'}`}>{newsFeedback.msg}</p>
          )}
        </form>

        <div className="lg:col-span-5 bg-[#172126] text-[#F5F3EE] rounded-xl p-6 md:p-8 flex flex-col justify-between items-center text-center gap-5">
          <div>
            <span className="font-label text-[11px] uppercase tracking-[0.14em] text-[#E8C87A] font-semibold">
              Need Something Specific?
            </span>
            <h2 className="font-headline text-[26px] text-white mt-1">
              Custom Orders &amp; Consultations
            </h2>
            <p className="font-body text-sm text-[#C7CDD1] mt-2 leading-relaxed">
              Request a specific gemstone, custom mala, or curated puja kit — or schedule a personal consultation.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <GlassButton variant="gold" size="md" rounded="lg" onClick={() => navigate('product-on-demand')}>
              {t('productOnDemand')}
            </GlassButton>
            <GlassButton
              variant="dark-glass"
              size="md"
              rounded="lg"
              onClick={() => navigate('astrology', { consultationService: 'Astrology' })}
            >
              {t('bookConsultation')}
            </GlassButton>
          </div>
        </div>
      </section>

      {/* Shipping & Order Information Modal */}
      {infoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#172126]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Shipping and Order Information"
        >
          <div className="w-full max-w-md bg-white border border-[#E5E2DA] rounded-xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-label text-[11px] uppercase tracking-[0.12em] text-[#006874] font-semibold">
                Order Information
              </span>
              <button
                type="button"
                onClick={() => setInfoModalOpen(false)}
                aria-label="Close order information dialog"
                className="w-8 h-8 rounded-full hover:bg-[#F5F3EE] flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <h2 className="font-headline text-[24px] text-[#172126] leading-snug">
              Shipping, Billing &amp; Support
            </h2>
            <ul className="text-left font-body text-sm text-[#4F5A60] flex flex-col gap-2.5 bg-[#FAF9F6] border border-[#ECE9E2] rounded-lg p-4">
              <li>• Insured pan-India delivery across serviceable PIN codes</li>
              <li>• Free shipping on eligible orders per store shipping rules</li>
              <li>• GST-compliant tax invoice and tracking details for every order</li>
              <li>• Optional complimentary blessing upon request at checkout</li>
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <GlassButton
                variant="primary"
                size="md"
                rounded="lg"
                className="flex-1"
                onClick={() => {
                  setInfoModalOpen(false);
                  navigate('shop');
                }}
              >
                {t('shopAll')}
              </GlassButton>
              <GlassButton
                variant="outline"
                size="md"
                rounded="lg"
                className="flex-1"
                onClick={() => {
                  setInfoModalOpen(false);
                  navigate('legal', { legalDoc: 'shipping' });
                }}
              >
                Shipping Policy
              </GlassButton>
            </div>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
};
