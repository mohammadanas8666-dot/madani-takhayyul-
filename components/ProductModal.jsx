'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Minus, Plus, ShoppingBag, Check, MessageCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { buildProductMessage, openWhatsApp } from '@/lib/whatsapp';

const PLACEHOLDER_IMG = 'https://placehold.co/800x800/1a1e2e/d4af37?text=KAZRI';

export default function ProductModal({ product, onClose }) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const images = product.images?.length ? product.images : [PLACEHOLDER_IMG];
  const maxQty = Math.max(1, Math.min(50, product.stock || 1));
  const outOfStock = product.stock <= 0;

  // Esc to close + lock background scroll while open
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(onClose, 900);
  };

  // NOTE: no await before openWhatsApp — keeps mobile popup blockers happy.
  const handleWhatsApp = () => {
    openWhatsApp(buildProductMessage(product, qty, window.location.origin));
  };

  const details = [
    ['Category', product.category],
    ['Fabric', product.fabric],
    ['Size', product.size],
    ['Color', product.color],
  ].filter(([, v]) => v);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/75"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#08110e] border border-gold-500/30 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-dark-950/80 border border-gold-500/30 text-gold-300"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Images */}
        <div className="relative aspect-square w-full bg-dark-950">
          <Image
            src={images[activeImg]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, 448px"
            className="object-cover"
          />
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 px-4 pt-3 overflow-x-auto scrollbar-none">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`relative w-14 h-14 shrink-0 rounded-lg overflow-hidden border-2 ${
                  i === activeImg ? 'border-gold-400' : 'border-transparent opacity-70'
                }`}
              >
                <Image src={img} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Details */}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-bold text-white leading-snug">{product.name}</h2>
            <span className="text-xl font-black text-gold-400 shrink-0">₹{product.price}</span>
          </div>

          {details.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {details.map(([k, v]) => (
                <span
                  key={k}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-gold-500/30 text-gold-200 bg-dark-950/60"
                >
                  {k}: <strong className="text-white">{v}</strong>
                </span>
              ))}
            </div>
          )}

          {product.description && (
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line line-clamp-6">
              {product.description}
            </p>
          )}

          {/* Quantity */}
          {!outOfStock && (
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-400">Quantity</span>
              <div className="flex items-center border border-gold-900/50 bg-dark-950 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-slate-300 active:bg-dark-800"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-bold text-white">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  className="p-2 text-slate-300 active:bg-dark-800"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* The two actions — always last */}
          {outOfStock ? (
            <p className="text-center text-sm font-bold text-red-400 py-2">Sold Out</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleAdd}
                disabled={added}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 font-extrabold text-sm active:scale-95 transition-transform"
              >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                {added ? 'Added' : 'Add to Cart'}
              </button>
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 py-3 rounded-xl border border-gold-500/60 bg-emerald-900/70 text-white font-extrabold text-sm active:scale-95 transition-transform"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                WhatsApp
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
