import React from 'react';
import { formatINR } from '../../data/seedData';
import { Product } from '../../types/store';
import { SmartImage } from '../SmartImage';

interface ProductCardProps {
  product: Product;
  isWished: boolean;
  ratingAvg: number;
  ratingCount: number;
  onOpen: () => void;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
  onQuickView?: () => void;
  couponHint?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWished,
  ratingAvg,
  ratingCount,
  onOpen,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  couponHint,
}) => {
  const outOfStock = product.stock <= 0 || product.stockStatus === 'out_of_stock';
  const hasVariants = product.variants.length > 1;
  const hasRequiredOptions = Boolean(product.customOptions?.some((o) => o.required));
  const discPct =
    product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  return (
    <article className="bg-white border border-[#ECE5D9] hover:border-[#CBBFAB] rounded-[14px] overflow-hidden flex flex-col transition-all duration-200 hover:shadow-[0_12px_30px_-18px_rgba(34,28,24,0.18)] group">
      {/* Studio Photography with White Top-Left Category Pill (Screenshot 230228) */}
      <div className="relative bg-[#FDFBF5] overflow-hidden aspect-[4/4.4]">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full h-full focus-visible:outline-none cursor-pointer"
          aria-label={`View details for ${product.name}`}
        >
          <SmartImage
            imageKey={product.imageKey}
            src={product.imageUrl}
            strictSrc
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Soft White Category Pill Top-Left matching Screenshot 230220 / 230228 */}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#221C18] text-[10.5px] sm:text-[11px] font-label font-medium shadow-[0_1px_4px_rgba(34,28,24,0.1)] max-w-[72%] truncate">
          {outOfStock ? 'Sold Out' : product.category}
        </span>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isWished
              ? 'bg-[#B23F2D] text-white shadow-xs'
              : 'bg-white/92 text-[#221C18] hover:text-[#B23F2D] hover:bg-white shadow-xs'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {isWished ? 'favorite' : 'favorite_border'}
          </span>
        </button>

        {/* Discount badge pinned bottom-left cleanly when discounted */}
        {!outOfStock && discPct > 0 && (
          <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#5A8759] text-white text-[10px] font-label font-semibold tabular-nums">
            -{discPct}%
          </span>
        )}
      </div>

      {/* Exact Screenshot 230228 Card Body: Serif Title -> Muted Subtitle -> Maroon Price -> Outlined Pill Button */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <button
            type="button"
            onClick={onOpen}
            className="text-left font-headline text-[15.5px] sm:text-[16.5px] font-semibold leading-[1.3] text-[#221C18] hover:text-[#8B4726] transition-colors line-clamp-2 cursor-pointer"
          >
            {product.name}
          </button>

          {product.subtitle ? (
            <p className="font-body text-[12.5px] text-[#6B6057] leading-snug line-clamp-2">
              {product.subtitle}
            </p>
          ) : ratingCount > 0 ? (
            <span className="font-mono text-[11px] text-[#8B4726] tabular-nums font-medium">
              {ratingAvg.toFixed(1)} ★ ({ratingCount} reviews)
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
              <span className="font-body text-[15px] text-[#6E240E] font-bold">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <span className="font-mono text-[11.5px] text-[#8A7F74] line-through">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
            {couponHint && !outOfStock && (
              <span className="font-body text-[10.5px] text-[#5A8759] font-medium truncate">
                {couponHint}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onQuickView || onOpen}
              className="flex-1 h-[38px] px-3 text-[11px] sm:text-[11.5px] font-label font-semibold tracking-[0.06em] uppercase border border-[#8B4726] text-[#6E240E] bg-white hover:bg-[#8B4726] hover:text-white transition-colors rounded-full whitespace-nowrap cursor-pointer"
            >
              {onQuickView ? 'QUICK VIEW' : outOfStock ? 'VIEW DETAILS' : 'SELECT OPTIONS'}
            </button>
            {!outOfStock && !hasVariants && !hasRequiredOptions && (
              <button
                type="button"
                onClick={onAddToCart}
                aria-label={`Add ${product.name} to cart`}
                title="Add to Cart"
                className="w-[38px] h-[38px] rounded-full border border-[#E2D8C9] bg-[#FDFBF5] hover:bg-[#8B4726] hover:border-[#8B4726] hover:text-white text-[#6E240E] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  add_shopping_cart
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
