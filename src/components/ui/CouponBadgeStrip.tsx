import React, { useState } from 'react';
import { formatINR } from '../../data/seedData';
import { PromoCoupon } from '../../types/store';

interface CouponBadgeStripProps {
  coupons: PromoCoupon[];
  variant?: 'banner' | 'compact' | 'pdp';
  title?: string;
}

export function getActiveCoupons(coupons: PromoCoupon[]): PromoCoupon[] {
  const today = new Date().toISOString().slice(0, 10);
  return coupons.filter((c) => {
    if (!c.active) return false;
    if (c.usageLimit > 0 && c.redemptions >= c.usageLimit) return false;
    if (c.expiresAt && today > c.expiresAt) return false;
    return true;
  });
}

export function formatCouponBenefit(c: PromoCoupon): string {
  if (c.type === 'free_shipping') return 'Free Shipping';
  if (c.type === 'fixed' && c.fixedAmount) return `Flat ${formatINR(c.fixedAmount)} Off`;
  if (c.discountPercent > 0) return `${c.discountPercent}% Off`;
  return 'Special Offer';
}

export const CouponBadgeStrip: React.FC<CouponBadgeStripProps> = ({
  coupons,
  variant = 'banner',
  title = 'Active Store Offers',
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const active = getActiveCoupons(coupons);

  if (active.length === 0) return null;

  const handleCopy = (code: string) => {
    try {
      void navigator.clipboard?.writeText(code);
    } catch {
      // clipboard fallback ignored silently
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode((cur) => (cur === code ? null : cur)), 2000);
  };

  if (variant === 'compact') {
    const first = active[0];
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#F8F6F2] border border-dashed border-[#C8BEB0] rounded-[4px]">
        <div className="flex items-center gap-2 min-w-0 text-[11.5px] text-[#221C18]">
          <span className="font-semibold text-[#5A8759] shrink-0">{formatCouponBenefit(first)}</span>
          <span className="text-[#625B54] truncate">
            with code <strong className="font-mono text-[#221C18]">{first.code}</strong>
            {first.minOrderValue > 0 ? ` on orders above ${formatINR(first.minOrderValue)}` : ''}
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleCopy(first.code)}
          className="text-[11px] font-label font-semibold text-[#8B4726] hover:text-[#221C18] underline underline-offset-2 shrink-0 cursor-pointer"
        >
          {copiedCode === first.code ? 'Copied' : 'Copy'}
        </button>
      </div>
    );
  }

  if (variant === 'pdp') {
    return (
      <div className="border border-[#E8E0D4] bg-[#FDFBF5] rounded-[6px] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11.5px] font-semibold text-[#221C18] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px] text-[#8B4726]" aria-hidden="true">
              local_offer
            </span>
            {title}
          </span>
          <span className="font-body text-[11px] text-[#625B54]">Applied at checkout</span>
        </div>
        <div className="flex flex-col gap-2">
          {active.slice(0, 3).map((c) => (
            <div
              key={c.code}
              className="flex items-center justify-between gap-3 bg-white border border-dashed border-[#D5CEC2] rounded-[4px] px-3 py-2"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="font-label text-[11.5px] font-semibold text-[#5A8759]">
                    {formatCouponBenefit(c)}
                  </span>
                  <span className="font-body text-[11.5px] text-[#625B54] truncate">
                    {c.description || (c.minOrderValue > 0 ? `Min order ${formatINR(c.minOrderValue)}` : 'Eligible order')}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#221C18] tracking-wide">
                  {c.code}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(c.code)}
                className={`px-2.5 py-1 text-[11px] font-label font-semibold rounded-[3px] border transition-colors shrink-0 cursor-pointer ${
                  copiedCode === c.code
                    ? 'bg-[#5A8759] text-white border-[#5A8759]'
                    : 'bg-white text-[#221C18] border-[#D5CEC2] hover:border-[#221C18]'
                }`}
              >
                {copiedCode === c.code ? 'Copied' : 'Copy Code'}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="w-full border-b border-[#E8E0D4] bg-[#FDFBF5]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <span className="material-symbols-outlined text-[16px] text-[#8B4726]" aria-hidden="true">
            confirmation_number
          </span>
          <span className="font-label text-[12px] font-semibold text-[#221C18]">{title}</span>
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5 md:pb-0">
          {active.slice(0, 4).map((c) => (
            <div
              key={c.code}
              className="flex items-center gap-2.5 bg-white border border-dashed border-[#C8BEB0] rounded-[4px] px-3 py-1.5 shrink-0"
            >
              <div className="flex flex-col leading-tight">
                <span className="font-label text-[11.5px] font-semibold text-[#221C18]">
                  {formatCouponBenefit(c)}
                  {c.minOrderValue > 0 && (
                    <span className="font-normal text-[#625B54] ml-1 tabular-nums">
                      · Min {formatINR(c.minOrderValue)}
                    </span>
                  )}
                </span>
                <span className="font-mono text-[10.5px] font-semibold text-[#8B4726] tracking-wide">
                  Code: {c.code}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(c.code)}
                className={`px-2 py-1 text-[10.5px] font-label font-semibold rounded-[3px] border transition-colors cursor-pointer ${
                  copiedCode === c.code
                    ? 'bg-[#5A8759] text-white border-[#5A8759]'
                    : 'bg-[#F8F6F2] text-[#221C18] border-[#D5CEC2] hover:bg-[#221C18] hover:text-white hover:border-[#221C18]'
                }`}
              >
                {copiedCode === c.code ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
