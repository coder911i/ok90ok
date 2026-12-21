import React, { useMemo, useState } from 'react';
import { ConfiguredCouriersRow } from '../components/CourierLogos';
import { HoroscopeWheel3D } from '../components/HoroscopeWheel3D';
import { SmartImage } from '../components/SmartImage';
import { StorefrontLayout } from '../components/StorefrontLayout';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassInput } from '../components/ui/GlassInput';
import { ProductCard } from '../components/ui/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';

export const HomePage: React.FC = () => {
  const { t } = useLanguage();
  const {
    products,
    categories,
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
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [newsFeedback, setNewsFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [benefitModalOpen, setBenefitModalOpen] = useState(false);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.publishStatus === 'published'),
    [products]
  );

  const visibleCategories = useMemo(
    () => categories.filter((c) => c.visible).sort((a, b) => a.order - b.order),
    [categories]
  );

  // Prioritize real categories that actually contain published products
  const categoryCards = useMemo(() => {
    const withCounts = visibleCategories.map((cat) => {
      const catItems = publishedProducts.filter((p) => p.category === cat.id);
      const repImage = cat.imageUrl || catItems.find((i) => i.imageUrl)?.imageUrl;
      return { cat, count: catItems.length, repImage };
    });
    const populated = withCounts.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
    return populated.length > 0 ? populated.slice(0, 8) : withCounts.slice(0, 6);
  }, [visibleCategories, publishedProducts]);

  const populatedTabs = useMemo(
    () => categoryCards.slice(0, 4).map((c) => c.cat.id),
    [categoryCards]
  );

  const featuredProducts = useMemo(() => {
    const pool =
      activeCollectionTab === 'All'
        ? publishedProducts
        : publishedProducts.filter((p) => p.category === activeCollectionTab);
    return pool.slice(0, 4);
  }, [publishedProducts, activeCollectionTab]);

  const bestSellers = useMemo(() => {
    const flagged = publishedProducts.filter((p) => p.isBestSeller);
    const pool = flagged.length >= 4 ? flagged : [...publishedProducts].sort((a, b) => b.stock - a.stock);
    return pool.slice(0, 4);
  }, [publishedProducts]);

  const newArrivals = useMemo(() => {
    const flagged = publishedProducts.filter((p) => p.isNewArrival);
    const seen = new Set(bestSellers.map((p) => p.id));
    const fallback = publishedProducts.filter((p) => !seen.has(p.id));
    const pool = flagged.length >= 4 ? flagged : fallback.length >= 4 ? fallback : publishedProducts;
    return pool.slice(0, 4);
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

  return (
    <StorefrontLayout>
      {/* 1. Centered Hero with Animated 3D Horoscope Wheel */}
      {heroConfig.visible && (
        <section className="relative overflow-hidden bg-midnight-navy text-dark-on-surface border-b border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 flex flex-col items-center text-center gap-6">
            {/* Top Trust Line */}
            <p className="font-label text-xs sm:text-sm text-solar-gold tracking-[0.12em] uppercase font-semibold">
              {t('heroEyebrow')}
            </p>

            {/* Centered Primary Headline & Subtitle */}
            <div className="max-w-3xl flex flex-col items-center gap-3">
              <h1 className="font-display text-3xl sm:text-4xl md:text-[46px] md:leading-[1.15] font-bold text-white tracking-tight">
                {t('heroTitle')}
              </h1>
              <p className="font-body text-sm sm:text-base text-dark-on-surface-variant max-w-2xl leading-relaxed">
                {t('heroDesc')}
              </p>
            </div>

            {/* Centered Primary CTAs */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <GlassButton
                variant="gold"
                size="lg"
                rounded="xl"
                onClick={() => navigate('shop')}
                className="min-w-[230px] text-base font-bold"
              >
                {t('shopAll')}
              </GlassButton>
              <GlassButton
                variant="dark-glass"
                size="lg"
                rounded="xl"
                onClick={() => navigate('kundali')}
                className="min-w-[190px]"
              >
                {t('freeKundali')}
              </GlassButton>
            </div>

            {/* Subtle popup trigger for free store benefits */}
            <button
              type="button"
              onClick={() => setBenefitModalOpen(true)}
              className="font-label text-xs sm:text-sm text-solar-gold/95 hover:text-solar-gold underline underline-offset-4 cursor-pointer transition-colors"
            >
              {t('freeBenefitsLink')}
            </button>

            {/* Animated 3D Vedic Horoscope Wheel */}
            <div className="w-full max-w-3xl rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-b from-[#060a1e] via-[#09112b] to-[#040716] shadow-2xl px-4 py-7 sm:py-9">
              <HoroscopeWheel3D
                onActionClick={() => navigate('kundali')}
                actionLabel="Open Full Kundali Chart →"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs font-label text-dark-on-surface-variant tabular-nums">
              <span>{publishedProducts.length} Live Products</span>
              <span aria-hidden="true">·</span>
              <span>{categoryCards.length} Collections</span>
              <span aria-hidden="true">·</span>
              <span>24–48 hr Insured Dispatch</span>
            </div>
          </div>
        </section>
      )}

      {/* 2. Shop by Categories — Real Database Inventory */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <span className="font-label text-xs uppercase tracking-[0.12em] text-light-primary font-semibold">
            Browse Collections
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface">{t('catHeading')}</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categoryCards.map(({ cat, count, repImage }) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('shop', { categoryFilter: cat.id, subcategoryFilter: '' })}
              className="group bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden text-left hover:border-light-primary hover:shadow-md transition-all flex flex-col cursor-pointer"
            >
              <div className="relative overflow-hidden aspect-[4/3] w-full bg-light-surface-container-low/60">
                <SmartImage
                  imageKey={cat.imageKey}
                  src={repImage}
                  alt={cat.label}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-title text-[15px] text-light-on-surface group-hover:text-light-primary truncate">
                    {cat.label}
                  </h3>
                  <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    {count > 0 ? `${count} ${count === 1 ? 'product' : 'products'}` : 'Coming soon'}
                  </span>
                </div>
                <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant group-hover:text-light-primary shrink-0">
                  arrow_forward
                </span>
              </div>
            </button>
          ))}
        </div>

        <div className="flex justify-center pt-1">
          <GlassButton
            variant="primary"
            size="md"
            rounded="xl"
            onClick={() => navigate('shop', { categoryFilter: 'All', subcategoryFilter: '' })}
          >
            {t('viewAllProducts')}
          </GlassButton>
        </div>
      </section>

      {/* 3. Featured Products — Filtered by Real Collections */}
      <section className="bg-white/60 border-y border-light-outline-variant/60 py-12 md:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.12em] text-light-primary font-semibold">
                Curated Selection
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">Featured Products</h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <GlassButton
                variant={activeCollectionTab === 'All' ? 'primary' : 'secondary'}
                size="sm"
                rounded="xl"
                onClick={() => setActiveCollectionTab('All')}
              >
                All
              </GlassButton>
              {populatedTabs.map((catId) => (
                <GlassButton
                  key={catId}
                  variant={activeCollectionTab === catId ? 'primary' : 'secondary'}
                  size="sm"
                  rounded="xl"
                  onClick={() => setActiveCollectionTab(catId)}
                >
                  {catId}
                </GlassButton>
              ))}
            </div>
          </div>

          {backendStatus === 'loading' && publishedProducts.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="h-80 rounded-xl bg-light-surface-container-low animate-pulse" />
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
            <p className="font-body text-body-md text-light-on-surface-variant py-6">
              No published products in this collection yet.
            </p>
          )}
        </div>
      </section>

      {/* 4. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-1 border-b border-light-outline-variant/60 pb-4">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-light-primary font-semibold">
              Most Popular
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">{t('bestSellers')}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {bestSellers.map((prod) => {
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
          <div className="flex justify-center pt-1">
            <GlassButton variant="secondary" size="md" rounded="xl" onClick={() => navigate('shop')}>
              {t('browseAll')}
            </GlassButton>
          </div>
        </section>
      )}

      {/* 5. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-14 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-1 border-b border-light-outline-variant/60 pb-4">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-light-primary font-semibold">
              Fresh Arrivals
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">{t('newArrivals')}</h2>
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
          <div className="flex justify-center pt-1">
            <GlassButton variant="secondary" size="md" rounded="xl" onClick={() => navigate('shop')}>
              {t('exploreAll')}
            </GlassButton>
          </div>
        </section>
      )}

      {/* 6. Brand Trust & Configured Shipping Partners */}
      <section className="bg-light-surface-container-low/60 border-y border-light-outline-variant/70 py-12 md:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.12em] text-light-primary font-semibold">
                Why Shop With Us
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                Quality Assurance &amp; Insured Delivery
              </h2>
            </div>
            <ConfiguredCouriersRow label="Shipping Partners" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {whyChooseUs
              .filter((w) => w.visible)
              .slice(0, 6)
              .map((w) => (
                <div
                  key={w.id}
                  className="bg-white rounded-xl border border-light-outline-variant/70 p-5 flex items-start gap-3.5"
                >
                  <span className="w-10 h-10 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {w.icon}
                    </span>
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title text-[15px] text-light-on-surface">{w.title}</h3>
                    <p className="font-body text-xs text-light-on-surface-variant leading-relaxed">{w.description}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews + Voluntary Google Business Review Link */}
      {(approvedReviews.length > 0 || settings.googleBusinessReviewUrl) && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-14 flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-label text-[11px] uppercase tracking-[0.12em] text-light-primary font-semibold">
                Customer Feedback
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">Verified Reviews</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {avgRating && (
                <span className="font-mono text-sm tabular-nums text-light-on-surface font-semibold">
                  {avgRating} ★ average · {approvedReviews.length} reviews
                </span>
              )}
              {settings.googleBusinessReviewUrl && (
                <a
                  href={settings.googleBusinessReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-light-outline-variant bg-white px-4 py-2 font-label text-xs font-semibold text-light-primary hover:border-light-primary transition-colors"
                >
                  <span>Write a Review on Google</span>
                  <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                </a>
              )}
            </div>
          </div>

          {approvedReviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {approvedReviews.slice(0, 3).map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white rounded-xl border border-light-outline-variant/80 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm text-warning tabular-nums font-semibold">
                        {rev.ratingValue.toFixed(1)} ★
                      </span>
                      {rev.verifiedPurchase && (
                        <span className="font-label text-[11px] text-success font-semibold">Verified Buyer</span>
                      )}
                    </div>
                    <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">“{rev.comment}”</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-light-on-surface-variant pt-3 border-t border-light-outline-variant/60">
                    <span className="font-title text-sm text-light-on-surface">{rev.customerName}</span>
                    <span className="font-mono">{rev.date}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 8. Educational Vedic Journal — Real Hostinger Articles Only */}
      {liveArticles.length > 0 && (
        <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-14 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2 border-b border-light-outline-variant/60 pb-4">
            <span className="font-label text-xs uppercase tracking-[0.12em] text-light-primary font-semibold">
              Guides &amp; Insights
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              {t('journalHeading')}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {liveArticles.map((art) => (
              <article
                key={art.id}
                className="bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="aspect-[16/9] bg-light-surface-container-low/60 overflow-hidden">
                  <SmartImage
                    imageKey={art.imageKey}
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4 text-center">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-[11px] uppercase tracking-wider text-light-primary font-semibold">
                      {art.categoryLabel} · {art.readTime}
                    </span>
                    <h3 className="font-title text-[16px] text-light-on-surface line-clamp-2">{art.title}</h3>
                    <p className="font-body text-xs text-light-on-surface-variant line-clamp-2">{art.excerpt}</p>
                  </div>
                  <div className="flex justify-center">
                    <GlassButton
                      variant="outline"
                      size="sm"
                      rounded="xl"
                      onClick={() => navigate('article', { articleSlug: art.slug })}
                    >
                      {t('readArticle')}
                    </GlassButton>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="flex justify-center pt-1">
            <GlassButton variant="secondary" size="md" rounded="xl" onClick={() => navigate('journal')}>
              {t('readAllArticles')}
            </GlassButton>
          </div>
        </section>
      )}

      {/* 9. Newsletter & Centered Custom Sourcing / Consultation CTAs */}
      <section className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleNewsSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-light-outline-variant/80 p-6 md:p-8 flex flex-col gap-4"
        >
          <div>
            <span className="font-label text-[11px] uppercase tracking-[0.12em] text-light-primary font-semibold">
              Newsletter
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
              Get New Arrival &amp; Studio Updates
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 min-w-0">
              <GlassInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                required
              />
            </div>
            <GlassButton type="submit" variant="primary" size="md" rounded="xl">
              Subscribe
            </GlassButton>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-body text-light-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="rounded border-light-outline text-light-primary"
            />
            <span>Send me occasional product updates and seasonal offers (unsubscribe anytime).</span>
          </label>
          {newsFeedback && (
            <p className={`font-mono text-xs ${newsFeedback.ok ? 'text-success' : 'text-error'}`}>{newsFeedback.msg}</p>
          )}
        </form>

        <div className="lg:col-span-5 bg-midnight-navy text-white rounded-2xl p-6 md:p-8 flex flex-col items-center text-center justify-between gap-5">
          <div>
            <span className="font-label text-xs uppercase tracking-[0.12em] text-solar-gold font-semibold">
              Custom Requests &amp; Guidance
            </span>
            <h2 className="font-headline text-headline-md text-white mt-1">
              Looking for a Specific Bead or Mala?
            </h2>
            <p className="font-body text-sm text-dark-on-surface-variant mt-2 leading-relaxed">
              Request rare Nepal Rudraksha lots, custom malas, or book a personal astrology consultation with our Acharya.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <GlassButton variant="gold" size="md" rounded="xl" onClick={() => navigate('product-on-demand')}>
              {t('productOnDemand')}
            </GlassButton>
            <GlassButton variant="dark-glass" size="md" rounded="xl" onClick={() => navigate('astrology')}>
              {t('bookConsultation')}
            </GlassButton>
          </div>
        </div>
      </section>

      {/* Optional Dismissible Pop-up for Free Store Benefits */}
      {benefitModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-space-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Free Store Benefits"
        >
          <div className="w-full max-w-md glass-modal rounded-2xl p-6 flex flex-col gap-4 text-center">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary font-semibold">
                Free Benefits
              </span>
              <button
                type="button"
                onClick={() => setBenefitModalOpen(false)}
                aria-label="Close benefits popup"
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Free Benefits Included with Your Order
            </h2>
            <ul className="text-left font-body text-sm text-light-on-surface-variant flex flex-col gap-2.5 bg-light-surface-container-low/70 rounded-xl p-4">
              <li>• Optional traditional blessing &amp; consecration on request (free)</li>
              <li>• Free insured pan-India shipping on eligible orders</li>
              <li>• Instant Free Kundali Maker based on Lahiri Ayanamsa</li>
              <li>• GST-compliant tax invoice and live parcel tracking on every order</li>
            </ul>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <GlassButton
                variant="primary"
                size="md"
                rounded="xl"
                onClick={() => {
                  setBenefitModalOpen(false);
                  navigate('shop');
                }}
              >
                {t('shopAll')}
              </GlassButton>
              <GlassButton
                variant="secondary"
                size="md"
                rounded="xl"
                onClick={() => {
                  setBenefitModalOpen(false);
                  navigate('kundali');
                }}
              >
                {t('freeKundali')}
              </GlassButton>
            </div>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
};
