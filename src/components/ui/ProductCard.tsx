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
    <article className="bg-white rounded-xl border border-[#E5E2DA] overflow-hidden flex flex-col transition-all duration-200 hover:border-[#C8C3B8] hover:shadow-[0_14px_30px_-16px_rgba(23,33,38,0.16)] group">
      <div className="relative bg-[#F5F3EE] overflow-hidden aspect-[4/3]">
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
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </button>

        {outOfStock && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#172126]/90 text-white text-[11px] font-label font-medium tracking-wide">
            Out of Stock
          </span>
        )}
        {!outOfStock && product.stockStatus === 'pre_order' && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#006874]/90 text-white text-[11px] font-label font-medium tracking-wide">
            Pre-Order
          </span>
        )}

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isWished
              ? 'bg-[#BA1A1A] text-white shadow-sm'
              : 'bg-white/90 text-[#172126] hover:text-[#BA1A1A] hover:bg-white shadow-xs'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {isWished ? 'favorite' : 'favorite_border'}
          </span>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#556066]">
            <span className="font-label font-semibold text-[#006874] truncate uppercase tracking-[0.06em]">
              {product.category}
            </span>
            {ratingCount > 0 && (
              <span className="font-mono text-[#8A6118] tabular-nums shrink-0">
                {ratingAvg.toFixed(1)} ★ ({ratingCount})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="text-left font-title text-[15px] font-semibold leading-snug text-[#172126] hover:text-[#006874] transition-colors line-clamp-2 cursor-pointer"
          >
            {product.name}
          </button>

          {product.subtitle && (
            <p className="font-body text-xs text-[#5E6A70] line-clamp-1">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 pt-3 border-t border-[#ECE9E2]">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="font-mono text-[15px] text-[#172126] font-semibold">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="font-mono text-xs text-[#7B8488] line-through">
                    {formatINR(product.mrp)}
                  </span>
                  <span className="font-label text-[11px] text-[#0D7A5F] font-semibold">
                    {discPct}% off
                  </span>
                </>
              )}
            </div>
            <span className="font-body text-[11px] text-[#5E6A70] tabular-nums shrink-0">
              {outOfStock ? 'Unavailable' : 'In stock'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {outOfStock || hasVariants || hasRequiredOptions ? (
              <GlassButton variant="secondary" size="sm" onClick={onOpen} className="w-full" rounded="lg">
                {outOfStock ? 'View Details' : 'Select Options'}
              </GlassButton>
            ) : (
              <>
                <GlassButton variant="outline" size="sm" onClick={onOpen} className="flex-1" rounded="lg">
                  Details
                </GlassButton>
                <GlassButton variant="primary" size="sm" onClick={onAddToCart} className="flex-1" rounded="lg">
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
