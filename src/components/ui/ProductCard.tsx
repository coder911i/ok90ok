import React from 'react';
import { formatINR } from '../../data/seedData';
import { Product } from '../../types/store';
import { SmartImage } from '../SmartImage';
import { GlassButton } from './GlassButton';

interface ProductCardProps {
  product: Product;
  isWished: boolean;
  ratingAvg: number;
  ratingCount: number;
  onOpen: () => void;
  onToggleWishlist: () => void;
  onAddToCart: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWished,
  ratingAvg,
  ratingCount,
  onOpen,
  onToggleWishlist,
  onAddToCart,
}) => {
  const outOfStock = product.stock <= 0 || product.stockStatus === 'out_of_stock';
  const hasVariants = product.variants.length > 1;
  const hasRequiredOptions = Boolean(product.customOptions?.some((o) => o.required));
  const discPct =
    product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  return (
    <article className="bg-white rounded-xl border border-light-outline-variant/80 overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-[0_14px_30px_-14px_rgba(15,31,42,0.16)] group">
      <div className="relative bg-light-surface-container-low/60 overflow-hidden aspect-[4/3]">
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
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {outOfStock && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-error text-white text-[11px] font-label font-semibold">
            Out of Stock
          </span>
        )}
        {!outOfStock && product.stockStatus === 'pre_order' && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-midnight-navy/90 text-white text-[11px] font-label font-semibold">
            Pre-Order
          </span>
        )}

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            isWished
              ? 'bg-error text-white border-error shadow-sm'
              : 'bg-white/92 text-light-on-surface border-light-outline-variant/70 hover:text-error hover:bg-white'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {isWished ? 'favorite' : 'favorite_border'}
          </span>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-[11px] text-light-on-surface-variant">
            <span className="font-label font-semibold text-light-primary truncate uppercase tracking-wide">
              {product.category}
            </span>
            {ratingCount > 0 && (
              <span className="font-mono text-warning tabular-nums shrink-0">
                {ratingAvg.toFixed(1)} ★ ({ratingCount})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="text-left font-title text-[15px] leading-snug text-light-on-surface hover:text-light-primary transition-colors line-clamp-2 cursor-pointer"
          >
            {product.name}
          </button>

          {product.subtitle && (
            <p className="font-body text-xs text-light-on-surface-variant line-clamp-1">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5 pt-2.5 border-t border-light-outline-variant/60">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-mono text-[16px] text-light-on-surface font-semibold">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="font-mono text-xs text-light-on-surface-variant line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="font-label text-[11px] text-success font-semibold">
                    {discPct}% off
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums shrink-0">
              {outOfStock ? 'Sold out' : `${product.stock} in stock`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {outOfStock || hasVariants || hasRequiredOptions ? (
              <GlassButton variant="secondary" size="sm" onClick={onOpen} className="w-full" rounded="xl">
                {outOfStock ? 'View Details' : 'Select Options'}
              </GlassButton>
            ) : (
              <>
                <GlassButton variant="outline" size="sm" onClick={onOpen} className="flex-1" rounded="xl">
                  Details
                </GlassButton>
                <GlassButton variant="primary" size="sm" onClick={onAddToCart} className="flex-1" rounded="xl">
                  Add to Bag
                </GlassButton>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
