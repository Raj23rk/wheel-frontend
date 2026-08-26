import React, { useState } from 'react';
import { FiCopy, FiCheck, FiClock, FiGift, FiInfo } from 'react-icons/fi';
import type { Offer, Coupon } from '../types';
import { formatDate, getDiscountLabel, copyToClipboard } from '../utils/helpers';

interface CouponCardProps {
  coupon: Coupon | { code: string; expiresAt: string };
  offer: Offer | {
    name?: string;
    title?: string;
    description?: string;
    discountType: 'percentage' | 'fixed' | 'freebie' | 'tryAgain';
    discountValue: number;
    terms?: string;
  };
}

const CouponCard: React.FC<CouponCardProps> = ({ coupon, offer }) => {
  const [copied, setCopied] = useState(false);
  const offerTitle = (offer as any).name || (offer as any).title || 'Special Reward';

  const handleCopy = async () => {
    const success = await copyToClipboard(coupon.code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="glass-card text-center space-y-4 animate-bounce-in max-w-md mx-auto shadow-2xl border-gold-500/30">
      {/* Offer icon */}
      <div className="w-16 h-16 mx-auto rounded-full bg-gold-500/20 flex items-center justify-center border border-gold-500/40">
        <FiGift className="w-8 h-8 text-gold-400" />
      </div>

      {/* Offer title */}
      <div>
        <h3 className="text-2xl font-display font-bold text-white">
          {getDiscountLabel(offer.discountType, offer.discountValue)}
        </h3>
        <p className="text-gold-300 font-semibold text-lg mt-1">{offerTitle}</p>
        {offer.description && (
          <p className="text-white/80 text-sm mt-1">{offer.description}</p>
        )}
      </div>

      {/* Coupon code container */}
      <div className="bg-navy-900/60 border-2 border-dashed border-gold-500/80 rounded-xl p-4 relative backdrop-blur-md">
        <p className="text-xs text-gold-400 font-medium uppercase tracking-widest mb-1">
          Your Exclusive Coupon Code
        </p>
        <p className="text-2xl sm:text-3xl font-mono font-extrabold text-white tracking-wider my-2">
          {coupon.code}
        </p>
        <button
          onClick={handleCopy}
          className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-600 text-white text-xs font-semibold shadow transition-all active:scale-95"
          title="Copy code"
        >
          {copied ? (
            <>
              <FiCheck className="w-4 h-4 text-white" /> Copied!
            </>
          ) : (
            <>
              <FiCopy className="w-4 h-4 text-white" /> Copy Code
            </>
          )}
        </button>
      </div>

      {/* Terms and Expiry */}
      <div className="pt-2 border-t border-white/10 text-xs text-white/70 space-y-1.5">
        <div className="flex items-center justify-center gap-1.5 text-white/80">
          <FiClock className="w-3.5 h-3.5 text-gold-400" />
          <span>Valid until <strong className="text-white">{formatDate(coupon.expiresAt)}</strong></span>
        </div>
        {offer.terms && (
          <div className="flex items-start justify-center gap-1 text-white/60">
            <FiInfo className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{offer.terms}</span>
          </div>
        )}
        <p className="text-white/50 text-[11px]">
          Show this code to the cashier at THE EYE LAND OPTICALS store checkout to redeem.
        </p>
      </div>
    </div>
  );
};

export default CouponCard;
