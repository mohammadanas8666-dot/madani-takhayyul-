'use client';

import ProductCard from './ProductCard';
import { Loader2, PackageX, Shirt, Crown, Gem, Sparkles, Footprints, Pill, UtensilsCrossed, UserRound, LayoutGrid, Flower2 } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/lib/categories';

// Order + icons for the category strip (anything new falls back to the end)
const CHIP_ORDER = ['Jubba', 'Kurta Pajama', 'Sadri', 'Pagdi', 'Naqab', 'Wedding Item'];
const CHIP_LABEL = { 'Wedding Item': 'Wedding' };
const CHIP_ICON = {
  All: LayoutGrid,
  Jubba: Shirt,
  'Kurta Pajama': Shirt,
  Sadri: Shirt,
  Pagdi: Crown,
  Naqab: UserRound,
  'Wedding Item': Gem,
  Dupatta: Sparkles,
  'Nalain Paak': Footprints,
  Talbeena: UtensilsCrossed,
  Madecine: Pill,
};
const CATEGORIES = [
  'All',
  ...CHIP_ORDER.filter((c) => PRODUCT_CATEGORIES.includes(c)),
  ...PRODUCT_CATEGORIES.filter((c) => !CHIP_ORDER.includes(c)),
];

export default function ProductGrid({
  products = [],
  totalCount = 0,
  selectedCategory = 'All',
  onCategoryChange,
  onLoadMore,
  hasMore = false,
  loading = false,
}) {
  return (
    <section className="my-6">
      {/* Category strip */}
      <div className="-mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-stretch gap-2.5 overflow-x-auto scrollbar-none pb-1">
          {CATEGORIES.map((cat) => {
            const Icon = CHIP_ICON[cat] || Flower2;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onCategoryChange && onCategoryChange(cat)}
                aria-pressed={active}
                className={`shrink-0 w-[84px] sm:w-24 flex flex-col items-center justify-center gap-1.5 py-3 px-1 rounded-2xl border text-center transition-all active:scale-95 ${
                  active
                    ? 'border-gold-400 bg-emerald-900/50 text-gold-300 shadow-[0_0_14px_rgba(212,175,55,0.35)]'
                    : 'border-gold-900/60 bg-emerald-950/40 text-slate-200 hover:border-gold-500/50'
                }`}
              >
                <Icon className={`w-7 h-7 ${active ? 'text-gold-400' : 'text-gold-300/80'}`} strokeWidth={1.5} />
                <span className="text-xs font-semibold leading-tight">{CHIP_LABEL[cat] || cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Heading + count */}
      <div className="flex items-end justify-between gap-3 mt-4 mb-4 px-0.5">
        <div>
          <h2 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            <Flower2 className="w-7 h-7 text-gold-400" strokeWidth={1.4} />
            {selectedCategory === 'All' ? 'Featured Products' : CHIP_LABEL[selectedCategory] || selectedCategory}
          </h2>
          <div className="mt-1 h-0.5 w-16 bg-gold-500/80 rounded" />
        </div>
        <p className="text-xs sm:text-sm text-slate-300 text-right shrink-0">
          {selectedCategory === 'All' ? (
            <>Showing <strong className="text-gold-400">{products.length}</strong> of <strong className="text-white">{totalCount}</strong> products</>
          ) : (
            <><strong className="text-gold-400">{totalCount}</strong> product{totalCount !== 1 ? 's' : ''}</>
          )}
        </p>
      </div>

      {/* Grid Content */}
      {loading && products.length === 0 ? (
        <div className="p-16 text-center">
          <Loader2 className="w-8 h-8 text-gold-400 animate-spin mx-auto" />
        </div>
      ) : products.length === 0 ? (
        <div className="p-12 text-center bg-dark-900/50 border border-gold-900/40 rounded-2xl max-w-lg mx-auto my-8">
          <PackageX className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">
            {selectedCategory === 'All' ? 'No products yet' : `No products in ${selectedCategory} yet`}
          </h3>
          <p className="text-slate-400 text-xs">
            {selectedCategory === 'All'
              ? "The owner hasn't added any products yet. Please check back soon."
              : 'Try a different category, or check back soon.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {products.map((product, idx) => (
            <ProductCard key={product._id} product={product} priority={idx < 2} />
          ))}
        </div>
      )}

      {/* Load More Button */}
      {hasMore && (
        <div className="text-center mt-10">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-dark-800 hover:bg-dark-800/70 border border-gold-900/50 text-white font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
                Loading Products...
              </>
            ) : (
              'Load More Products'
            )}
          </button>
        </div>
      )}
    </section>
  );
}
