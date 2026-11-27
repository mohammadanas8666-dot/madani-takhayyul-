'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Share2, Check, MessageCircle } from 'lucide-react';

// Popup is only downloaded when someone actually opens it.
const ProductModal = dynamic(() => import('./ProductModal'), { ssr: false });

const PLACEHOLDER_IMG = 'https://placehold.co/600x600/0a1411/d4af37?text=KAZRI';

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

  // Card tap, Add to Cart and WhatsApp all open the SAME popup.
  // (Ctrl/Cmd/middle-click still opens the normal product page in a new tab.)
  const openModal = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  return (
    <>
      <Link
        href={`/product/${product._id}`}
        onClick={openModal}
        className="group relative block overflow-hidden rounded-xl border border-gold-500/25 bg-black aspect-square sm:aspect-[4/3] hover:border-gold-500/60 transition-colors"
      >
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
                : 'bg-black/65 text-gold-300 border-gold-500/40'
            }`}
          >
            {tag}
          </span>
        )}

        <button
          onClick={handleShare}
          title="Share"
          aria-label="Share this product"
          className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-black/55 border border-white/15 text-gold-300 active:scale-90 transition-transform"
        >
          {shared ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
        </button>

        {/* Transparent details strip over the image (no solid panel) */}
        <div className="absolute inset-x-0 bottom-0 px-2.5 pb-2.5 pt-10 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
          <h3 className="text-xs sm:text-sm font-semibold text-white drop-shadow line-clamp-1">{product.name}</h3>
          <div className="mt-1 flex items-center justify-between gap-1.5">
            <span className="text-[15px] sm:text-lg font-black text-white drop-shadow leading-none">
              ₹{product.price}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={openModal}
                disabled={isOutOfStock}
                title="Add to Cart"
                aria-label="Add to Cart"
                className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 shadow-lg disabled:opacity-40 active:scale-90 transition-transform"
              >
                <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={2} />
              </button>
              <button
                onClick={openModal}
                disabled={isOutOfStock}
                title="WhatsApp"
                aria-label="Order on WhatsApp"
                className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border border-gold-500/60 bg-emerald-800/85 text-white shadow-lg disabled:opacity-40 active:scale-90 transition-transform"
              >
                <MessageCircle className="w-[22px] h-[22px]" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </Link>

      {open && <ProductModal product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
