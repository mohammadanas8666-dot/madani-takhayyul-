'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight } from 'lucide-react';

// Same popup as the product cards (loaded only when opened)
const ProductModal = dynamic(() => import('./ProductModal'), { ssr: false });

const PLACEHOLDER_IMG = 'https://placehold.co/1200x700/1a1e2e/d4af37?text=KAZRI';
const AUTO_SLIDE_INTERVAL = 3000; // ms between auto-advances
const RESUME_DELAY = 3500; // ms of no user interaction before auto-slide resumes

export default function HeroSlider({ featuredProducts = [] }) {
  const [modalProduct, setModalProduct] = useState(null);
  const scrollRef = useRef(null);
  const autoTimerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const stepRight = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const slideWidth = el.firstElementChild?.offsetWidth || el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 5;

    if (atEnd) {
      // Loop back to the start smoothly
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: slideWidth, behavior: 'smooth' });
    }
  }, []);

  const startAutoSlide = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    autoTimerRef.current = setInterval(stepRight, AUTO_SLIDE_INTERVAL);
  }, [stepRight]);

  const stopAutoSlide = useCallback(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
  }, []);

  // Pause autoplay briefly whenever the user manually interacts (drag/swipe/scroll),
  // then resume automatically — so both directions work: auto-slide + manual swipe.
  const handleUserInteraction = useCallback(() => {
    stopAutoSlide();
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(startAutoSlide, RESUME_DELAY);
  }, [stopAutoSlide, startAutoSlide]);

  // Track which slide is active (for dot indicators) as the user scrolls/swipes
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const slideWidth = el.firstElementChild?.offsetWidth || el.clientWidth;
    const index = Math.round(el.scrollLeft / slideWidth);
    setActiveIndex(index);
  }, []);

  const goToSlide = useCallback((index) => {
    const el = scrollRef.current;
    if (!el) return;
    const slideWidth = el.firstElementChild?.offsetWidth || el.clientWidth;
    el.scrollTo({ left: index * slideWidth, behavior: 'smooth' });
    handleUserInteraction();
  }, [handleUserInteraction]);

  useEffect(() => {
    if (featuredProducts.length > 1) {
      startAutoSlide();
    }
    return () => {
      stopAutoSlide();
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [featuredProducts.length, startAutoSlide, stopAutoSlide]);

  if (!featuredProducts || featuredProducts.length === 0) {
    return null;
  }

  return (
    <>
    <div className="relative w-full overflow-hidden rounded-2xl border border-gold-500/20">
      <div
        ref={scrollRef}
        onPointerDown={handleUserInteraction}
        onWheel={handleUserInteraction}
        onTouchStart={handleUserInteraction}
        onScroll={handleScroll}
        className="flex w-full overflow-x-auto scrollbar-none snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {featuredProducts.map((product, idx) => {
          const imgUrl = product.images?.[0] || PLACEHOLDER_IMG;
          return (
            <Link
              key={product._id}
              href={`/product/${product._id}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
                e.preventDefault();
                setModalProduct(product);
              }}
              className="snap-center shrink-0 w-full"
            >
              <div className="relative w-full h-40 sm:h-60 lg:h-72 overflow-hidden bg-black">
                <Image
                  src={imgUrl}
                  alt={product.name}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-right"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent" />

                <div className="absolute inset-y-0 left-0 w-3/5 max-w-sm px-4 sm:px-8 flex flex-col justify-center gap-1.5 sm:gap-2">
                  <span className="text-gold-300 text-[10px] sm:text-xs font-semibold tracking-widest uppercase line-clamp-1">
                    {product.category}
                  </span>
                  <h3
                    className="text-white font-bold text-lg sm:text-3xl leading-tight line-clamp-2"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {product.name}
                  </h3>
                  <p className="text-gold-300 text-xs sm:text-base font-semibold">&#8377;{product.price}</p>
                  <span className="mt-0.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 font-bold text-[11px] sm:text-sm px-3.5 py-1.5">
                    Shop Now <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Dot Indicators */}
      {featuredProducts.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {featuredProducts.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === activeIndex ? 'w-5 bg-gold-400' : 'w-1.5 bg-white/70'
              }`}
            />
          ))}
        </div>
      )}
    </div>

    {modalProduct && <ProductModal product={modalProduct} onClose={() => setModalProduct(null)} />}
    </>
  );
}
