import React, { useMemo, useRef, useState } from 'react';
import { Award, HeartHandshake, ReceiptText, ShieldCheck } from 'lucide-react';
import journeySourcing2d from '../assets/images/journey_sourcing_2d_1798134879746.jpg';
import journeySelection2d from '../assets/images/journey_selection_2d_1798134880490.jpg';
import journeyProcess2d from '../assets/images/journey_process_2d_1798134880847.jpg';
import journeyHandpicked2d from '../assets/images/journey_handpicked_2d_1798134879971.jpg';
import journeyStudio2d from '../assets/images/journey_studio_2d_1798134880955.jpg';
import { formatINR } from '../data/seedData';
import { ImageKey, JournalArticle, PageRoute, Product, ProductCategory, ReviewModerationItem, StudioSettings } from '../types/store';
import { SmartImage } from './SmartImage';
import { ProductCard } from './ui/ProductCard';

/* ──────────────────────────────────────────────────────────────────────────
 * 0. CREAM TRUST MARQUEE STRIP (Screenshot 230213)
 *    Warm ivory #FDFBF5 ticker with deep maroon-terracotta serif labels
 *    separated by crisp four-point stars (✦).
 * ────────────────────────────────────────────────────────────────────────── */
const TRUST_MARQUEE_ITEMS = [
  '100% Authentic Origin',
  'Hand-Selected Specimens',
  'Transparent GST Billing',
  'Pan-India Insured Dispatch',
  'Honest Natural Status',
];

export const TrustMarqueeStrip: React.FC = () => (
  <div className="w-full bg-[#FDFBF5] border-y border-[#EAE2D6] py-3 overflow-hidden select-none">
    <div className="flex items-center whitespace-nowrap animate-marquee">
      {[0, 1, 2, 3].map((dup) => (
        <React.Fragment key={dup}>
          {TRUST_MARQUEE_ITEMS.map((item, idx) => (
            <span
              key={`${dup}-${idx}`}
              className="inline-flex items-center gap-6 mx-6 font-headline text-[16px] sm:text-[18px] text-[#6B240E] tracking-[0.01em]"
            >
              <span className="text-[12px] text-[#7A2A10]" aria-hidden="true">
                ✦
              </span>
              <span>{item}</span>
            </span>
          ))}
        </React.Fragment>
      ))}
    </div>
  </div>
);

/* ──────────────────────────────────────────────────────────────────────────
 * 1. CIRCULAR GOLD-RING "Our Collections" ROW (Screenshot 230220)
 * ────────────────────────────────────────────────────────────────────────── */
interface CircularCollectionsRowProps {
  onSelectCategory: (cat: 'All' | ProductCategory) => void;
}

const CIRCULAR_COLLECTIONS: { label: string; imageKey: ImageKey; category: ProductCategory }[] = [
  { label: 'Shankh & Shells', imageKey: 'shankh', category: 'Shankh & Sea Shells' },
  { label: 'Pooja Essentials', imageKey: 'pujaVastu', category: 'Pooja Essentials' },
  { label: 'Nepal Rudraksh', imageKey: 'rudraksha', category: 'Rudraksh' },
  { label: 'Natural Gemstones', imageKey: 'gemstonesCollection', category: 'Gemstones' },
  { label: 'Vastu Solutions', imageKey: 'shriYantra', category: 'Vastu Shashtra Products' },
];

export const CircularCollectionsRow: React.FC<CircularCollectionsRowProps> = ({ onSelectCategory }) => (
  <section className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
    <h2 className="font-headline italic text-[32px] sm:text-[42px] leading-tight font-normal text-[#B89A58] text-center mb-8">
      Our Collections
    </h2>
    <div className="flex items-start justify-start sm:justify-center gap-5 sm:gap-9 lg:gap-12 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {CIRCULAR_COLLECTIONS.map((col) => (
        <button
          key={col.label}
          type="button"
          onClick={() => onSelectCategory(col.category)}
          className="group flex flex-col items-center gap-3 shrink-0 w-[122px] sm:w-[144px] cursor-pointer"
        >
          <span className="w-[110px] h-[110px] sm:w-[132px] sm:h-[132px] rounded-full p-1.5 border-[1.5px] border-[#C3A362] bg-white transition-transform duration-300 group-hover:scale-[1.04]">
            <SmartImage
              imageKey={col.imageKey}
              alt={col.label}
              className="w-full h-full rounded-full object-cover"
            />
          </span>
          <span className="font-headline text-[14px] sm:text-[15px] text-[#221C18] group-hover:text-[#8B4726] transition-colors text-center leading-snug">
            {col.label}
          </span>
        </button>
      ))}
    </div>
  </section>
);

/* ──────────────────────────────────────────────────────────────────────────
 * 2. "Our Bestsellers" TALL PORTRAIT SHOWCASE CAROUSEL (Screenshot 230220)
 * ────────────────────────────────────────────────────────────────────────── */
interface BestsellersShowcaseProps {
  products: Product[];
  onViewAll: () => void;
  onOpenProduct: (productId: string) => void;
}

export const BestsellersShowcaseCarousel: React.FC<BestsellersShowcaseProps> = ({
  products,
  onViewAll,
  onOpenProduct,
}) => {
  if (products.length === 0) return null;
  return (
    <section className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col items-center justify-center text-center gap-4 mb-7">
        <h2 className="font-headline text-[32px] sm:text-[42px] leading-tight font-normal text-[#221C18] text-center">
          Our Bestsellers
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="px-6 py-3 rounded-[10px] bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer shrink-0"
        >
          VIEW ALL BESTSELLERS →
        </button>
      </div>

      <div className="flex justify-start lg:justify-center gap-4 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {products.map((prod) => (
          <button
            key={prod.id}
            type="button"
            onClick={() => onOpenProduct(prod.id)}
            className="group relative snap-start shrink-0 w-[235px] sm:w-[258px] aspect-[3/3.9] rounded-[14px] overflow-hidden bg-[#F5EFE4] text-left cursor-pointer"
          >
            <SmartImage
              imageKey={prod.imageKey}
              src={prod.imageUrl}
              strictSrc
              alt={prod.name}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#221C18] text-[11px] font-label font-medium shadow-xs max-w-[82%] truncate">
              {prod.category}
            </span>
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#1A130D]/80 via-[#1A130D]/30 to-transparent text-white opacity-95 group-hover:opacity-100 transition-opacity">
              <p className="font-headline text-[15px] font-medium leading-snug line-clamp-1">{prod.name}</p>
              <span className="font-body text-[12.5px] font-semibold text-[#F6E2B8] tabular-nums">
                {formatINR(prod.price)}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 3. FEATURED PRODUCTS HORIZONTAL CAROUSEL (Screenshot 230228)
 *    Left serif heading + right terracotta VIEW ALL button + overlaid circular
 *    scroll arrows + pill QUICK VIEW cards.
 * ────────────────────────────────────────────────────────────────────────── */
interface FeaturedProductsCarouselProps {
  title: string;
  ctaLabel: string;
  products: Product[];
  wishlist: string[];
  getRating: (id: string) => { avg: number; count: number };
  getCouponHint: (prod: Product) => string | undefined;
  onViewAll: () => void;
  onOpenProduct: (id: string) => void;
  onQuickView: (prod: Product) => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (id: string) => void;
}

export const FeaturedProductsCarousel: React.FC<FeaturedProductsCarouselProps> = ({
  title,
  ctaLabel,
  products,
  wishlist,
  getRating,
  getCouponHint,
  onViewAll,
  onOpenProduct,
  onQuickView,
  onToggleWishlist,
  onAddToCart,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  if (products.length === 0) return null;

  const scrollBy = (dir: number) => {
    scrollerRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col items-center justify-center text-center gap-4 mb-7">
        <h2 className="font-headline text-[30px] sm:text-[40px] leading-tight font-normal text-[#221C18] text-center">
          {title}
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="px-6 py-3 rounded-[10px] bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[11.5px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer shrink-0"
        >
          {ctaLabel} →
        </button>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll products left"
          className="hidden md:flex absolute left-2 top-[34%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-[#E8E0D4] text-[#221C18] hover:border-[#8B4726] hover:text-[#8B4726] items-center justify-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            chevron_left
          </span>
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Scroll products right"
          className="hidden md:flex absolute right-2 top-[34%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-[#E8E0D4] text-[#221C18] hover:border-[#8B4726] hover:text-[#8B4726] items-center justify-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            chevron_right
          </span>
        </button>

        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((prod) => {
            const r = getRating(prod.id);
            return (
              <div key={prod.id} className="snap-start shrink-0 w-[238px] sm:w-[258px] flex flex-col">
                <ProductCard
                  product={prod}
                  isWished={wishlist.includes(prod.id)}
                  ratingAvg={r.avg}
                  ratingCount={r.count}
                  couponHint={getCouponHint(prod)}
                  onOpen={() => onOpenProduct(prod.id)}
                  onQuickView={() => onQuickView(prod)}
                  onToggleWishlist={() => onToggleWishlist(prod.id)}
                  onAddToCart={() => onAddToCart(prod.id)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 4. EXPLORE COLLECTIONS ASYMMETRIC BENTO GRID (Screenshot 230257)
 *    Desktop: Row 1 = 3 equal landscape cards | Row 2 = 2-col wide + 1-col right.
 *    Mobile: clean 2-col + full-width bottom card.
 * ────────────────────────────────────────────────────────────────────────── */
interface ExploreCollectionsBentoProps {
  onNavigateShop: (opts?: { categoryFilter?: 'All' | ProductCategory; featuredGroup?: string }) => void;
}

export const ExploreCollectionsBento: React.FC<ExploreCollectionsBentoProps> = ({ onNavigateShop }) => {
  return (
    <section className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h2 className="font-headline text-[32px] sm:text-[42px] leading-[1.14] font-normal text-[#221C18] text-center mb-8 sm:mb-10">
        Explore AstroLogical Solutions™
      </h2>

      {/* Row 1: 3 Equal Rounded Landscape Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-4 sm:mb-5">
        {(
          [
            {
              lines: ['PUJA &', 'VASTU KITS'],
              imageKey: 'pujaVastu' as ImageKey,
              action: () => onNavigateShop({ categoryFilter: 'Pooja Essentials' }),
            },
            {
              lines: ['FESTIVE', 'GIFTING'],
              imageKey: 'shankh' as ImageKey,
              action: () => onNavigateShop({ categoryFilter: 'Shankh & Sea Shells' }),
            },
            {
              lines: ['RUDRAKSH', '& MALAS'],
              imageKey: 'rudraksha' as ImageKey,
              action: () => onNavigateShop({ categoryFilter: 'Rudraksh' }),
            },
          ]
        ).map((card) => (
          <button
            key={card.lines.join('-')}
            type="button"
            onClick={card.action}
            className="group relative overflow-hidden rounded-[14px] aspect-[16/9.6] text-left bg-[#EFE7D8] cursor-pointer"
          >
            <SmartImage
              imageKey={card.imageKey}
              alt={card.lines.join(' ')}
              className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#F2E7D3]/95 via-[#F2E7D3]/68 to-transparent"
            />
            <div className="relative z-10 h-full px-6 sm:px-7 flex flex-col justify-center">
              <span className="font-headline text-[22px] sm:text-[26px] font-semibold leading-[1.08] text-[#5C1F0E]">
                {card.lines.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Row 2: 2-Column Wide Spanning Banner + 1-Column Right Card (exact Screenshot 230257) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <button
          type="button"
          onClick={() => onNavigateShop({ categoryFilter: 'All' })}
          className="lg:col-span-2 group relative overflow-hidden rounded-[14px] aspect-[16/8.2] lg:aspect-[21/7.6] text-left bg-[#EFE7D8] cursor-pointer"
        >
          <SmartImage
            imageKey="heroNavagraha"
            alt="All Sacred Collections"
            className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F2E7D3]/95 via-[#F2E7D3]/70 to-transparent"
          />
          <div className="relative z-10 h-full px-7 sm:px-14 flex flex-col justify-center max-w-lg">
            <span className="font-headline text-[16px] sm:text-[21px] font-medium tracking-[0.04em] text-[#5C1F0E] leading-tight">
              ALL SACRED
            </span>
            <span className="font-headline text-[32px] sm:text-[46px] font-semibold tracking-[0.02em] text-[#5C1F0E] leading-none mt-1">
              COLLECTIONS
            </span>
            <span
              aria-hidden="true"
              className="mt-3 block w-36 h-[1px] bg-[#8B4726]/45"
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateShop({ categoryFilter: 'Tulsi & Wood Malas' })}
          className="group relative overflow-hidden rounded-[14px] aspect-[16/9.6] lg:aspect-auto text-left bg-[#EFE7D8] cursor-pointer min-h-[210px]"
        >
          <SmartImage
            imageKey="tulsiMala"
            alt="New Arrivals"
            className="absolute inset-0 w-full h-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#F2E7D3]/95 via-[#F2E7D3]/65 to-transparent"
          />
          <div className="relative z-10 h-full px-6 sm:px-7 flex flex-col justify-center">
            <span className="font-headline text-[24px] sm:text-[28px] font-semibold leading-[1.08] text-[#5C1F0E]">
              <span className="block">NEW</span>
              <span className="block">ARRIVALS</span>
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 5. FRAMED 5-STEP HORIZONTAL JOURNEY CARD (Screenshot 230247)
 *    Reproduces the bordered ivory infographic card with numbered terracotta
 *    badges (1..5), dashed connectors, wider center process panel, and bottom
 *    4-pillar trust strip + brand wordmark.
 * ────────────────────────────────────────────────────────────────────────── */
export const HorizontalOriginJourneyCard: React.FC = () => {
  const pillars = [
    { Icon: ShieldCheck, line1: 'Authentic Origin', line2: 'Honest Disclosure' },
    { Icon: Award, line1: 'Hand-Selected', line2: 'Studio Quality' },
    { Icon: ReceiptText, line1: 'Transparent MRP', line2: 'GST Invoicing' },
    { Icon: HeartHandshake, line1: 'Curated With Care', line2: 'Pan-India Dispatch' },
  ];

  return (
    <section className="w-full bg-[#FDFBF5] py-12 sm:py-16">
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[18px] border-[1.5px] border-[#2C241E]/80 bg-[#FDF9F1] p-5 sm:p-8 lg:p-10 shadow-[0_12px_36px_-22px_rgba(34,28,24,0.25)]">
          {/* Framed Top Header */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="font-headline text-[19px] sm:text-[22px] font-semibold text-[#221C18] block leading-none">
              The Journey of
            </span>
            <h2 className="font-headline text-[30px] sm:text-[42px] font-semibold text-[#8B4726] tracking-[-0.01em] leading-tight mt-1">
              AstroLogical Solutions™
            </h2>
            <div className="flex items-center justify-center gap-3 mt-1.5">
              <span className="h-[1px] w-12 sm:w-20 bg-[#C3A362]" aria-hidden="true" />
              <span className="font-label text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#7D401E]">
                STUDIO &amp; SACRED SOURCING
              </span>
              <span className="h-[1px] w-12 sm:w-20 bg-[#C3A362]" aria-hidden="true" />
            </div>
            <p className="font-headline text-[14px] sm:text-[16px] text-[#3A312A] mt-3 leading-snug">
              From trusted traditional sources to your sacred space, curated with clarity and care.
            </p>
          </div>

          {/* 2D Stick-Art 5-Step Illustrated Process with Terracotta Dashed Connector Path */}
          <div className="relative">
            {/* Desktop Horizontal Dashed Path behind the 5 cards */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-1/2 left-8 right-8 -translate-y-1/2 border-t-[3px] border-dashed border-[#B55B2A]/65 pointer-events-none z-0"
            />
            {/* Mobile Vertical Dashed Path connecting stacked cards */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute left-8 top-10 bottom-10 border-l-[3px] border-dashed border-[#B55B2A]/60 pointer-events-none z-0"
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-3.5 items-stretch">
              {/* Step 1 — Deep Slate 2D Stick-Art Gathering */}
              <article className="lg:col-span-2 rounded-[14px] bg-[#1C2A39] text-white border border-[#14202C] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-[#FDF9F1]/40">
                      1
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold leading-tight">Direct Sourcing</h3>
                  </div>
                  <p className="font-body text-[11px] text-[#E4ECF2] leading-snug">
                    Natural Rudraksh, Shankh, and stones gathered from trusted origin channels.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#162230] border border-white/10">
                  <img
                    src={journeySourcing2d}
                    alt="2D stick-art illustration of artisans gathering natural Rudraksha and sacred specimens"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </article>

              {/* Step 2 — Cream 2D Stick-Art Sorting & Selection */}
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      2
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      Careful Selection
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Visual inspection, weight grading, and honest natural-status disclosure.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
                    src={journeySelection2d}
                    alt="2D stick-art illustration of specialists inspecting Rudraksha, conch shells, and gemstones"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </article>

              {/* Step 3 — Wider Center 2D Stick-Art Preparation Flowchart */}
              <article className="md:col-span-2 lg:col-span-4 rounded-[14px] bg-[#FBF6EB] border-[1.5px] border-[#C9B391] p-3.5 sm:p-4 flex flex-col justify-between gap-3 shadow-xs">
                <div className="flex items-center justify-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                    3
                  </span>
                  <h3 className="font-headline text-[15px] sm:text-[16px] font-semibold text-[#221C18]">
                    The Preparation Process
                  </h3>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[16/9] bg-[#FBF6EB] border border-[#E4D7C2]">
                  <img
                    src={journeyProcess2d}
                    alt="2D stick-art step-by-step diagram showing cleansing, weighing, sun-drying, and safe packing"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center font-label text-[10px] font-semibold text-[#4A3728]">
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">1. Gentle Wash</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">2. Weight Check</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">3. Sun Drying</span>
                  <span className="rounded-[6px] bg-white border border-[#E5DAC7] px-1.5 py-1">4. Safe Packing</span>
                </div>
              </article>

              {/* Step 4 — 2D Stick-Art Founder Handpicking */}
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      4
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      Handpicked Quality
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Individually reviewed at our Muzaffarnagar studio before listing.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
                    src={journeyHandpicked2d}
                    alt="2D stick-art illustration of founder hand-picking a natural shankh and mala"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </article>

              {/* Step 5 — 2D Stick-Art Studio Boutique Handoff */}
              <article className="lg:col-span-2 rounded-[14px] bg-[#F5EFE4] border-[1.5px] border-[#DFD2BE] p-3 flex flex-col justify-between gap-2.5 shadow-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#B55B2A] text-white font-label text-[11px] font-bold flex items-center justify-center shrink-0 ring-2 ring-white">
                      5
                    </span>
                    <h3 className="font-headline text-[13.5px] font-semibold text-[#221C18] leading-tight">
                      From Our Studio
                    </h3>
                  </div>
                  <p className="font-body text-[11px] text-[#4A423C] leading-snug">
                    Dispatched pan-India with transparent GST billing and live tracking.
                  </p>
                </div>
                <div className="rounded-[10px] overflow-hidden aspect-[4/3] bg-[#F5EFE4] border border-[#E5DAC7]">
                  <img
                    src={journeyStudio2d}
                    alt="2D stick-art illustration of a warm studio counter handing a parcel to visitors"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </article>
            </div>
          </div>

          {/* Bottom Unified 4-Pillar Trust Bar with crisp SVG icons */}
          <div className="mt-7 rounded-[12px] border border-[#DFD5C5] bg-[#FAF4E8]/90 p-4 sm:px-6 flex flex-col lg:flex-row items-center justify-between gap-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 w-full lg:w-auto flex-1">
              {pillars.map(({ Icon, line1, line2 }, idx) => (
                <div
                  key={line1}
                  className={`flex flex-col items-center text-center gap-1.5 ${
                    idx > 0 ? 'sm:border-l sm:border-[#DFD5C5] sm:pl-4' : ''
                  }`}
                >
                  <span className="w-10 h-10 rounded-full border border-[#8B4726]/45 bg-white/70 text-[#6E341A] flex items-center justify-center">
                    <Icon className="w-[19px] h-[19px]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className="leading-tight font-body text-[11px] font-semibold text-[#2F2823]">
                    <span className="block">{line1}</span>
                    <span className="block font-normal text-[#5E554D]">{line2}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 shrink-0 lg:pl-6 lg:border-l lg:border-[#DFD5C5]">
              <div className="text-right">
                <span className="font-headline text-[19px] sm:text-[22px] font-semibold text-[#8B4726] leading-none block">
                  AstroLogical Solutions™
                </span>
                <span className="font-label text-[9px] uppercase tracking-[0.2em] text-[#7D401E] block mt-1">
                  TRADITION &amp; CLARITY
                </span>
              </div>
              <div className="w-14 h-12 rounded-[8px] overflow-hidden border border-[#E0D5C3] shrink-0">
                <SmartImage imageKey="shankh" alt="Natural sacred conch" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 6. NATURAL VS TREATED COMPARISON SECTION (Screenshot 225417)
 * ────────────────────────────────────────────────────────────────────────── */
interface ComparisonSpec {
  id: 'shankh' | 'rudraksha' | 'gemstones';
  tabLabel: string;
  leftTitle: string;
  rightTitle: string;
  leftBadge: string;
  rightBadge: string;
  leftImg: ImageKey;
  rightImg: ImageKey;
  leftPoints: string[];
  rightPoints: string[];
}

const COMPARISON_SPECS: ComparisonSpec[] = [
  {
    id: 'shankh',
    tabLabel: 'Shankh',
    leftTitle: 'Natural Shankh',
    rightTitle: 'Repaired Shankh',
    leftBadge: 'Natural',
    rightBadge: 'Repaired',
    leftImg: 'shankh',
    rightImg: 'pujaVastu',
    leftPoints: [
      'Natural Texture',
      'Unpolished Finish',
      'Organic Uneven Surface',
      'Resonant Sound',
      'Weight Verified',
      '100% Natural Shell',
      'Hand Selected',
      'Clear Origin Disclosure',
    ],
    rightPoints: [
      'Repaired with POP or Resin',
      'Artificial White Coating',
      'Over-Polished Shiny Surface',
      'Artificially Light in Weight',
      'Altered Outer Shape',
      'Filled Cracks or Tips',
      'Dull Sound Quality',
      'Non-Natural Surface Finish',
    ],
  },
  {
    id: 'rudraksha',
    tabLabel: 'Rudraksh',
    leftTitle: 'Authentic Rudraksh',
    rightTitle: 'Carved / Treated Bead',
    leftBadge: 'Natural',
    rightBadge: 'Imitation',
    leftImg: 'rudraksha',
    rightImg: 'tulsiMala',
    leftPoints: [
      'Natural Deep Mukhi Lines',
      'Closed End-to-End Clefts',
      'Organic Seed Texture',
      'Consistent Seed Density',
      'Unpainted Natural Tone',
      'Nepal & Java Origin Stated',
      'Individually Inspected',
      'Honest Certificate Status',
    ],
    rightPoints: [
      'Artificially Carved Lines',
      'Glued or Joined Segments',
      'Uniform Plastic Smoothness',
      'Unnaturally Heavy Fill',
      'Heavy Chemical Dyeing',
      'Unclear Source Claims',
      'No Batch Traceability',
      'Synthetic Resin Finish',
    ],
  },
  {
    id: 'gemstones',
    tabLabel: 'Gemstones',
    leftTitle: 'Disclosed Natural Ratna',
    rightTitle: 'Synthetic / Glass',
    leftBadge: 'Natural',
    rightBadge: 'Treated',
    leftImg: 'yellowSapphire',
    rightImg: 'blueSapphire',
    leftPoints: [
      'Honest Natural Classification',
      'Visible Natural Inclusions',
      'Exact Carat & Ratti Weight',
      'Treatment Status Disclosed',
      'Origin Clearly Mentioned',
      'Lab Report Available Where Listed',
      'Transparent GST Invoice',
      'Curated by Specialists',
    ],
    rightPoints: [
      'Undisclosed Glass Filling',
      'Synthetic Air Bubbles',
      'Artificial Colour Coating',
      'Missing Treatment Disclosure',
      'Inflated Origin Claims',
      'No Verifiable Lab Serial',
      'Unbilled Cash Pricing',
      'Uniform Plastic Appearance',
    ],
  },
];

export const AuthenticVsTreatedSection: React.FC = () => {
  const [activeId, setActiveId] = useState<'shankh' | 'rudraksha' | 'gemstones'>('shankh');
  const spec = COMPARISON_SPECS.find((s) => s.id === activeId) ?? COMPARISON_SPECS[0];

  return (
    <section className="w-full bg-white py-14 sm:py-16 border-t border-[#F0EAE0]">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-7">
          <h2 className="font-headline text-[30px] sm:text-[40px] leading-[1.14] font-medium text-[#221C18]">
            {spec.leftTitle.split(' ')[0]} vs {spec.rightTitle.split(' ')[0]}
          </h2>
          <p className="font-body text-[14px] sm:text-[15px] text-[#4A423C] mt-2">
            Is your sacred item authentic? Here&apos;s how to tell.
          </p>

          <div className="inline-flex items-center gap-5 border-b border-[#E8E0D4] mt-5">
            {COMPARISON_SPECS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`pb-2 text-[12.5px] font-label tracking-[0.03em] border-b-2 -mb-px transition-colors cursor-pointer ${
                  activeId === item.id
                    ? 'border-[#8B4726] text-[#8B4726] font-semibold'
                    : 'border-transparent text-[#6E6359] hover:text-[#221C18]'
                }`}
              >
                {item.tabLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 mb-9">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="text-[#5A8759] font-bold text-[19px] leading-none" aria-hidden="true">
                ✓
              </span>
              <h3 className="font-title text-[17px] sm:text-[19px] font-semibold text-[#7D401E]">
                {spec.leftTitle}
              </h3>
            </div>
            <ul className="flex flex-col gap-3">
              {spec.leftPoints.map((pt) => (
                <li key={pt} className="flex items-center gap-3 font-body text-[14px] sm:text-[15px] text-[#2F2823]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#5A8759] shrink-0" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="text-[#B23F2D] font-semibold text-[18px] leading-none" aria-hidden="true">
                ✕
              </span>
              <h3 className="font-title text-[17px] sm:text-[19px] font-semibold text-[#7D401E]">
                {spec.rightTitle}
              </h3>
            </div>
            <ul className="flex flex-col gap-3">
              {spec.rightPoints.map((pt) => (
                <li key={pt} className="flex items-center gap-3 font-body text-[14px] sm:text-[15px] text-[#2F2823]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B23F2D] shrink-0" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <div className="relative overflow-hidden rounded-[8px] aspect-[4/3] bg-[#F4F1EC]">
            <SmartImage
              imageKey={spec.leftImg}
              alt={`${spec.leftTitle} genuine specimen`}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3.5 py-1.5 rounded-[4px] bg-[#8AA384] text-white font-label text-[12px] sm:text-[13px] font-semibold tracking-[0.02em]">
              {spec.leftBadge}
            </span>
          </div>
          <div className="relative overflow-hidden rounded-[8px] aspect-[4/3] bg-[#F4F1EC]">
            <SmartImage
              imageKey={spec.rightImg}
              alt={`${spec.rightTitle} visual reference`}
              className="w-full h-full object-cover saturate-[0.75] contrast-[1.06]"
            />
            <span className="absolute top-3 right-3 sm:top-4 sm:right-4 px-3.5 py-1.5 rounded-[4px] bg-[#9A6048] text-white font-label text-[12px] sm:text-[13px] font-semibold tracking-[0.02em]">
              {spec.rightBadge}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 7. REVIEWS CAROUSEL CARD (Screenshot 225442 — strictly REAL DB reviews)
 * ────────────────────────────────────────────────────────────────────────── */
interface ReviewsCarouselSectionProps {
  reviews: ReviewModerationItem[];
  avgRating: string | null;
  settings: StudioSettings;
  onWriteReviewFallback: () => void;
}

export const ReviewsCarouselSection: React.FC<ReviewsCarouselSectionProps> = ({
  reviews,
  avgRating,
  settings,
  onWriteReviewFallback,
}) => {
  const [idx, setIdx] = useState(0);
  if (reviews.length === 0 && !settings.googleBusinessReviewUrl) return null;

  const activeReview = reviews.length > 0 ? reviews[idx % reviews.length] : null;
  const starCount = activeReview ? Math.max(1, Math.min(5, Math.round(activeReview.ratingValue))) : 5;

  return (
    <section className="w-full bg-white py-14 sm:py-16 border-t border-[#F0EAE0]">
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 flex flex-col gap-6">
        <div className="flex justify-end">
          {settings.googleBusinessReviewUrl ? (
            <a
              href={settings.googleBusinessReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-[6px] bg-[#1F1F1F] hover:bg-[#8B4726] text-white font-label text-[13px] font-medium transition-colors"
            >
              Write a Review
            </a>
          ) : (
            <button
              type="button"
              onClick={onWriteReviewFallback}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-[6px] bg-[#1F1F1F] hover:bg-[#8B4726] text-white font-label text-[13px] font-medium transition-colors cursor-pointer"
            >
              Write a Review
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-4">
          <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-[8px] overflow-hidden border border-[#EAE2D6] bg-[#FDFBF5] shrink-0">
            <SmartImage imageKey="shankh" alt="AstroLogical Solutions™" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-0.5 text-left">
            <h2 className="font-headline text-[19px] sm:text-[21px] font-semibold text-[#221C18] leading-tight">
              AstroLogical Solutions™
            </h2>
            <div className="flex items-center gap-0.5 text-[#EBB94B] text-[18px] leading-none" aria-label="Star rating">
              {[0, 1, 2, 3, 4].map((s) => (
                <span key={s} aria-hidden="true">
                  ★
                </span>
              ))}
            </div>
            <p className="font-body text-[13px] font-semibold text-[#221C18] tabular-nums">
              {reviews.length > 0
                ? `${avgRating ? `${avgRating} · ` : ''}${reviews.length} Verified ${reviews.length === 1 ? 'Review' : 'Reviews'}`
                : 'Share your experience with us'}
            </p>
          </div>
        </div>

        {activeReview && (
          <div className="relative flex items-center gap-2 sm:gap-4">
            {reviews.length > 1 && (
              <button
                type="button"
                onClick={() => setIdx((i) => (i - 1 + reviews.length) % reviews.length)}
                aria-label="Previous review"
                className="p-2 text-[#6E6359] hover:text-[#221C18] transition-colors cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
            )}

            <article className="flex-1 rounded-[14px] bg-[#F7F6F3] px-6 sm:px-8 py-6 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#3A5A8C] text-white font-title text-[17px] font-semibold flex items-center justify-center shrink-0">
                  {(activeReview.customerName || 'A').charAt(0).toUpperCase()}
                </span>
                <div className="flex flex-col leading-tight min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-[15px] font-semibold text-[#221C18] truncate">
                      {activeReview.customerName}
                    </span>
                    {activeReview.verifiedPurchase && (
                      <span className="text-[10.5px] font-label font-semibold text-[#5A8759]">Verified</span>
                    )}
                  </div>
                  <span className="font-body text-[12.5px] text-[#6E6359]">{activeReview.date}</span>
                </div>
              </div>

              <div className="flex items-center gap-0.5 text-[#EBB94B] text-[18px] leading-none">
                {[0, 1, 2, 3, 4].map((s) => (
                  <span key={s} className={s < starCount ? 'text-[#EBB94B]' : 'text-[#DBD5CA]'} aria-hidden="true">
                    ★
                  </span>
                ))}
              </div>

              <p className="font-body text-[14px] sm:text-[14.5px] text-[#352E28] leading-relaxed">
                {activeReview.comment}
              </p>
            </article>

            {reviews.length > 1 && (
              <button
                type="button"
                onClick={() => setIdx((i) => (i + 1) % reviews.length)}
                aria-label="Next review"
                className="p-2 text-[#6E6359] hover:text-[#221C18] transition-colors cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 8. 3-COLUMN EDITORIAL BLOGS SECTION (Screenshot 230305)
 *    Sharp rectangular image, uppercase category + date, bold serif title,
 *    2-line excerpt, underlined READ MORE link, centered terracotta VIEW MORE.
 * ────────────────────────────────────────────────────────────────────────── */
interface EditorialBlogsSectionProps {
  articles: JournalArticle[];
  onNavigate: (route: PageRoute, opts?: { articleSlug?: string }) => void;
}

export const EditorialBlogsSection: React.FC<EditorialBlogsSectionProps> = ({ articles, onNavigate }) => {
  if (articles.length === 0) return null;

  return (
    <section className="w-full bg-white py-14 sm:py-16 border-t border-[#F0EAE0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-9">
        <h2 className="font-headline text-[34px] sm:text-[42px] leading-[1.14] font-normal text-[#221C18] text-center">
          Blogs
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {articles.map((art) => (
            <article key={art.id} className="flex flex-col gap-3.5 group">
              <button
                type="button"
                onClick={() => onNavigate('article', { articleSlug: art.slug })}
                className="overflow-hidden aspect-[16/10] bg-[#F6F1E8] w-full text-left cursor-pointer"
              >
                <SmartImage
                  imageKey={art.imageKey}
                  src={art.imageUrl}
                  alt={art.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#4A423C]">
                  {art.categoryLabel}
                </span>
                <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#5E554D]">
                  {art.scheduledAt || art.readTime}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('article', { articleSlug: art.slug })}
                  className="text-left font-headline text-[19px] sm:text-[21px] leading-[1.3] font-medium text-[#221C18] group-hover:text-[#8B4726] transition-colors line-clamp-3 cursor-pointer mt-0.5"
                >
                  {art.title}
                </button>
                {art.excerpt && (
                  <p className="font-body text-[13px] text-[#5E554D] leading-relaxed line-clamp-2 mt-0.5">
                    {art.excerpt}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('article', { articleSlug: art.slug })}
                  className="self-start mt-2 font-label text-[11.5px] uppercase tracking-[0.06em] font-semibold text-[#221C18] hover:text-[#8B4726] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  READ MORE
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="px-9 py-3.5 rounded-[10px] bg-[#8B4726] hover:bg-[#70381C] text-white font-label text-[13px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
          >
            VIEW MORE
          </button>
        </div>
      </div>
    </section>
  );
};

/* ──────────────────────────────────────────────────────────────────────────
 * 9. FOLLOW ON INSTAGRAM SOCIAL CAROUSEL (Screenshot 225454)
 * ────────────────────────────────────────────────────────────────────────── */
interface SocialInstagramCarouselProps {
  instagramUrl?: string;
  onExploreShop: () => void;
}

const SOCIAL_HIGHLIGHTS: { label: string; caption: string; imageKey: ImageKey }[] = [
  { label: 'Sacred Shankh', caption: 'Dakshinavarti Shankh Guide', imageKey: 'shankh' },
  { label: 'Nepal Rudraksh', caption: 'Authentic Mukhi Selection', imageKey: 'rudraksha' },
  { label: 'Shri Yantra', caption: 'Vastu Altar Placement', imageKey: 'shriYantra' },
  { label: 'Natural Ratna', caption: 'Gemstone Clarity Basics', imageKey: 'gemstonesCollection' },
  { label: 'Puja Setup', caption: 'Brass Diya & Ritual Care', imageKey: 'pujaVastu' },
  { label: 'Crystal Decor', caption: 'Workspace Harmony Tips', imageKey: 'crystalTree' },
];

export const SocialInstagramCarousel: React.FC<SocialInstagramCarouselProps> = ({
  instagramUrl,
  onExploreShop,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const derivedHandle = useMemo(() => {
    if (!instagramUrl) return '@ASTROLOGICALSOLUTIONS';
    const match = instagramUrl.match(/instagram\.com\/([^/?#]+)/i);
    return match ? `@${match[1].toUpperCase()}` : '@ASTROLOGICALSOLUTIONS';
  }, [instagramUrl]);

  const scrollToSlide = (idx: number) => {
    setActiveDot(idx);
    const el = scrollRef.current;
    if (!el) return;
    const child = el.children[idx] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft - 16, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full bg-[#FDFBF5] py-14 sm:py-16 border-t border-[#EFE8DB] overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="font-headline text-[32px] sm:text-[42px] leading-[1.12] font-normal text-[#2B2118]">
            Follow <em className="italic font-normal text-[#C3A362]">On Instagram</em>
          </h2>
          {instagramUrl ? (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 font-label text-[11.5px] uppercase tracking-[0.12em] text-[#7D6540] hover:text-[#8B4726] transition-colors"
            >
              <span>FOLLOW {derivedHandle}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onExploreShop}
              className="mt-2 inline-flex items-center gap-2 font-label text-[11.5px] uppercase tracking-[0.12em] text-[#7D6540] hover:text-[#8B4726] transition-colors cursor-pointer"
            >
              <span>EXPLORE {derivedHandle}</span>
              <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>

        <div
          ref={scrollRef}
          onScroll={(e) => {
            const target = e.currentTarget;
            const approx = Math.round(target.scrollLeft / 280);
            setActiveDot(Math.max(0, Math.min(SOCIAL_HIGHLIGHTS.length - 1, approx)));
          }}
          className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SOCIAL_HIGHLIGHTS.map((item) => {
            const CardTag = instagramUrl ? 'a' : 'button';
            const cardProps = instagramUrl
              ? { href: instagramUrl, target: '_blank', rel: 'noopener noreferrer' }
              : { type: 'button' as const, onClick: onExploreShop };
            return (
              <CardTag
                key={item.label}
                {...cardProps}
                className="group relative snap-start shrink-0 w-[265px] sm:w-[290px] aspect-[3/4] rounded-[14px] overflow-hidden bg-[#221C18] text-left cursor-pointer"
              >
                <SmartImage
                  imageKey={item.imageKey}
                  alt={item.caption}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#18120D]/80 via-transparent to-transparent"
                />
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 flex items-center justify-center text-white/85 drop-shadow-md group-hover:scale-110 transition-transform">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v13.72c0 .79.87 1.27 1.54.84l10.67-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14Z" />
                    </svg>
                  </span>
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="font-label text-[10.5px] uppercase tracking-[0.08em] text-[#E6CFA0] block">
                    {item.label}
                  </span>
                  <span className="font-headline text-[17px] leading-snug font-medium">{item.caption}</span>
                </div>
              </CardTag>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {SOCIAL_HIGHLIGHTS.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`View highlight ${idx + 1}: ${item.label}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeDot === idx ? 'w-7 bg-[#C3A362]' : 'w-2 bg-[#E4DBCB] hover:bg-[#D5C7AE]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
