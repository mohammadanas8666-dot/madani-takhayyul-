'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Share2, Check, MessageCircle } from 'lucide-react';

// Popup is only downloaded when someone actually opens it.
const ProductModal = dynamic(() => import('./ProductModal'), { ssr: false });

const PLACEHOLDER_IMG = 'https://placehold.co/600x750/1a1e2e/d4af37?text=KAZRI';

export default function ProductCard({ product, priority = false }) {
  const [shared, setShared] = useState(false);
  const [open, setOpen] = useState(false);
  const imgUrl = product.images?.[0] || PLACEHOLDER_IMG;
  const isOutOfStock = product.stock <= 0;

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/product/${product._id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} — ₹${product.price} on KAZRI`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShared(true);
        setTimeout(() => setShared(false), 1800);
      }
    } catch {
      /* share cancelled */
    }
  };

  // Both buttons open the same popup — customer picks the action there.
  const openModal = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  return (
    <>
      <Link
        href={`/product/${product._id}`}
        className="group relative block overflow-hidden rounded-2xl border border-gold-500/30 bg-dark-900 aspect-[4/5] sm:aspect-[3/4]"
      >
        <Image
          src={imgUrl}
          alt={product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover"
        />

        {/* Top badges */}
        {(isOutOfStock || product.badge) && (
          <span
            className={`absolute top-2 left-2 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
              isOutOfStock
                ? 'bg-red-600/90 text-white border-red-400/50 uppercase'
                : 'bg-dark-950/85 text-gold-300 border-gold-500/50'
            }`}
          >
            {isOutOfStock ? 'Sold Out' : product.badge}
          </span>
        )}

        <button
          onClick={handleShare}
          title="Share this product"
          aria-label="Share this product"
          className="absolute top-2 right-2 p-2 rounded-full bg-dark-950/80 border border-gold-500/30 text-gold-300 active:scale-90 transition-transform"
        >
          {shared ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>

        {/* Bottom info — plain gradient (no blur: cheaper on phones) */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 pt-14 bg-gradient-to-t from-black via-black/85 to-transparent">
          <div className="flex items-end justify-between gap-2 mb-2">
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-semibold text-white line-clamp-1">{product.name}</h3>
              <p className="text-base sm:text-lg font-black text-white">₹{product.price}</p>
            </div>
            {product.category && (
              <span className="shrink-0 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full border border-gold-500/50 text-gold-300 bg-dark-950/70 max-w-[45%] truncate">
                {product.category}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={openModal}
              disabled={isOutOfStock}
              className="flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] sm:text-xs font-extrabold bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 disabled:opacity-40 active:scale-95 transition-transform"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
            </button>
            <button
              onClick={openModal}
              disabled={isOutOfStock}
              className="flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] sm:text-xs font-extrabold border border-gold-500/60 bg-emerald-900/80 text-white disabled:opacity-40 active:scale-95 transition-transform"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp
            </button>
          </div>
        </div>
      </Link>

      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
