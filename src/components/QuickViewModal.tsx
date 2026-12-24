import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/seedData';
import { Product } from '../types/store';
import { SmartImage } from './SmartImage';
import { CouponBadgeStrip } from './ui/CouponBadgeStrip';
import { GlassButton } from './ui/GlassButton';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddedToCart?: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  onClose,
  onAddedToCart,
}) => {
  const { coupons, wishlist, toggleWishlist, addToCart, navigate } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    const def = product.variants.find((v) => v.available && v.stock > 0) ?? product.variants[0];
    setSelectedVariantId(def?.id);
    setQuantity(product.minQty || 1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const price = activeVariant ? activeVariant.price : product.price;
  const mrp = activeVariant ? activeVariant.mrp : product.mrp;
  const stock = activeVariant ? activeVariant.stock : product.stock;
  const discPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const outOfStock =
    product.stockStatus === 'out_of_stock' ||
    (product.stockStatus !== 'pre_order' && stock <= 0) ||
    (activeVariant ? !activeVariant.available && product.stockStatus !== 'pre_order' : false);
  const isWished = wishlist.includes(product.id);
  const imgSrc = activeVariant?.imageUrl || product.imageUrl;

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product.id, {
      variantId: activeVariant?.id,
      quantity,
      energizeRequested: true,
    });
    onClose();
    onAddedToCart?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#221C18]/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view for ${product.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[780px] bg-white border border-[#E8E0D4] shadow-2xl grid grid-cols-1 md:grid-cols-12 overflow-hidden max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image */}
        <div className="md:col-span-6 bg-[#F8F6F2] relative aspect-square md:aspect-auto md:min-h-[420px]">
          <SmartImage
            imageKey={activeVariant?.imageKey || product.imageKey}
            src={imgSrc}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {discPct > 0 && !outOfStock && (
            <span className="absolute top-3 left-3 bg-[#221C18] text-white font-label text-[10.5px] font-semibold px-2 py-1 tracking-wide">
              Save {discPct}%
            </span>
          )}
        </div>

        {/* Details */}
        <div className="md:col-span-6 p-5 sm:p-6 overflow-y-auto flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-[11px] uppercase tracking-[0.08em] text-[#8B4726] font-semibold">
                  {product.category}
                  {product.graha ? ` · ${product.graha}` : ''}
                </span>
                <h2 className="font-headline text-[24px] leading-snug text-[#221C18] font-semibold mt-0.5">
                  {product.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick view"
                className="w-8 h-8 rounded-[4px] hover:bg-[#F8F6F2] text-[#221C18] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="font-mono text-[20px] font-semibold text-[#221C18]">
                {formatINR(price)}
              </span>
              {mrp > price && (
                <>
                  <span className="font-mono text-[13px] text-[#7A7168] line-through">
                    {formatINR(mrp)}
                  </span>
                  <span className="font-label text-[11.5px] font-semibold text-[#5A8759]">
                    {discPct}% off
                  </span>
                </>
              )}
            </div>
            <p className="font-body text-[11.5px] text-[#625B54] -mt-2">
              Inclusive of {product.gstPercent}% GST ·{' '}
              <span className={outOfStock ? 'text-[#B23F2D] font-medium' : 'text-[#5A8759] font-medium'}>
                {outOfStock ? 'Out of stock' : `${stock} in stock`}
              </span>
            </p>

            {product.subtitle && (
              <p className="font-body text-[13px] text-[#4A443E] leading-relaxed">{product.subtitle}</p>
            )}

            {product.variants.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[11.5px] font-semibold text-[#221C18]">
                  Select Option
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((v) => {
                    const active = v.id === activeVariant?.id;
                    const oos = !v.available || v.stock <= 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={`px-2.5 py-1.5 text-[11.5px] font-label border rounded-[4px] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#221C18] text-white border-[#221C18]'
                            : oos
                            ? 'bg-[#F8F6F2] text-[#9A9086] border-[#E8E0D4] line-through'
                            : 'bg-white text-[#221C18] border-[#D5CEC2] hover:border-[#221C18]'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <CouponBadgeStrip coupons={coupons} variant="compact" />
          </div>

          <div className="flex flex-col gap-2.5 pt-3 border-t border-[#E8E0D4]">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center border border-[#D5CEC2] rounded-[4px] bg-white h-[40px]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(product.minQty || 1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-full flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono cursor-pointer"
                >
                  −
                </button>
                <span className="w-8 text-center font-mono text-[12.5px] tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock || 10), q + 1))}
                  aria-label="Increase quantity"
                  className="w-8 h-full flex items-center justify-center text-[#221C18] hover:bg-[#F8F6F2] font-mono cursor-pointer"
                >
                  +
                </button>
              </div>

              <GlassButton
                variant="primary"
                size="md"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex-1"
              >
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </GlassButton>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isWished ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-[40px] h-[40px] border rounded-[4px] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  isWished
                    ? 'bg-[#B23F2D] border-[#B23F2D] text-white'
                    : 'bg-white border-[#D5CEC2] text-[#221C18] hover:border-[#221C18]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isWished ? 'favorite' : 'favorite_border'}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('product', { productId: product.id });
              }}
              className="text-center font-label text-[12px] text-[#8B4726] hover:text-[#221C18] underline underline-offset-2 py-1 cursor-pointer"
            >
              View Full Product Details →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
