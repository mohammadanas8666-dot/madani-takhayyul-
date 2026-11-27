'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Share2, Check, MessageCircle } from 'lucide-react';

// Popup is only downloaded when someone actually opens it.
const ProductModal = dynamic(() => import('./ProductModal'), { ssr: false });

const PLACEHOLDER_IMG = 'https://placehold.co/600x450/0a1411/d4af37?text=KAZRI';

export default function ProductCard({ product, priority = false }) {
  const [shared, setShared] = useState(false);
  const [open, setOpen] = useState(false);
  const imgUrl = product.images?.[0] || PLACEHOLDER_IMG;
  const isOutOfStock = product.stock <= 0;
  const tag = isOutOfStock ? 'Sold Out' : product.badge || product.category;

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/product/${product._id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} - ₹${product.price} on MYKAZRI`,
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
        className="group block overflow-hidden rounded-xl border border-gold-500/20 bg-[#08110e] hover:border-gold-500/50 transition-colors"
      >
        {/* Image (short, wide) */}
        <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
          <Image
            src={imgUrl}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-top"
          />

          {tag && (
            <span
              className={`absolute top-1.5 left-1.5 max-w-[70%] truncate text-[9px] sm:text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isOutOfStock
                  ? 'bg-red-600/90 text-white border-red-400/50'
                  : 'bg-black/70 text-gold-300 border-gold-500/40'
              }`}
            >
              {tag}
            </span>
          )}

          <button
            onClick={handleShare}
            title="Share"
            aria-label="Share this product"
            className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-black/60 border border-white/15 text-gold-300 active:scale-90 transition-transform"
          >
            {shared ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
          </button>
        </div>

        {/* Info + compact icon buttons */}
        <div className="px-2.5 pt-2 pb-2.5">
          <h3 className="text-xs sm:text-sm font-medium text-slate-100 line-clamp-1">{product.name}</h3>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-bold text-gold-400">₹{product.price}</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={openModal}
                disabled={isOutOfStock}
                title="Add to Cart"
                aria-label="Add to Cart"
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 disabled:opacity-40 active:scale-90 transition-transform"
              >
                <ShoppingBag className="w-4 h-4" />
              </button>
              <button
                onClick={openModal}
                disabled={isOutOfStock}
                title="WhatsApp"
                aria-label="Order on WhatsApp"
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-600 text-white disabled:opacity-40 active:scale-90 transition-transform"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Link>

      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
