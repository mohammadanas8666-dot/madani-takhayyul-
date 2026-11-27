'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const PLACEHOLDER_IMG = 'https://placehold.co/1200x700/1a1e2e/d4af37?text=KAZRI';
const AUTO_SLIDE_INTERVAL = 3000; // ms between auto-advances
const RESUME_DELAY = 3500; // ms of no user interaction before auto-slide resumes

export default function HeroSlider({ featuredProducts = [] }) {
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
    <div className="relative w-full">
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
              className="snap-center shrink-0 w-full group"
            >
              <div className="relative w-full h-72 sm:h-96 lg:h-[28rem] overflow-hidden bg-dark-900">
                <Image
                  src={imgUrl}
                  alt={product.name}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-right"
                />
                {/* Left-to-right dark fade so the text is readable on any photo */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent" />

                <div className="absolute inset-y-0 left-0 w-3/5 max-w-md px-5 sm:px-10 flex flex-col justify-center gap-3">
                  <span className="text-gold-300 text-xs sm:text-sm font-semibold tracking-widest uppercase">
                    {product.category}
                  </span>
                  <h3
                    className="text-white font-bold text-3xl sm:text-5xl leading-tight line-clamp-3"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="h-px w-10 bg-gold-500/70" />
                    <span className="text-gold-400 text-xs">✦</span>
                    <span className="h-px w-10 bg-gold-500/70" />
                  </div>
                  <p className="text-slate-200 text-sm sm:text-base">₹{product.price}</p>
                  <span className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 text-dark-950 font-extrabold text-sm px-5 py-2.5 shadow-lg shadow-gold-500/20">
                    Shop Now →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Dot Indicators */}
      {featuredProducts.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {featuredProducts.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === activeIndex ? 'w-6 bg-gold-400' : 'w-2 bg-white/90'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}