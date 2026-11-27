'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Header from '@/components/Header';
import HeroSlider from '@/components/HeroSlider';
import ProductGrid from '@/components/ProductGrid';

export default function HomeClient({ initialProducts = [], initialFeatured = [], initialTotal = 0, initialFailed = false }) {
  const router = useRouter();

  const [products, setProducts] = useState(initialProducts);
  const [featuredProducts, setFeaturedProducts] = useState(initialFeatured);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(initialFailed);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialProducts.length < initialTotal);
  const [totalCount, setTotalCount] = useState(initialTotal);
  // The server already sent page 1 of "All" — don't fetch it again on first paint
  const skipFirstFetch = useRef(!initialFailed);

  const fetchProducts = useCallback(async (category = selectedCategory, search = searchTerm, pageNum = 1) => {
    setLoading(true);
    try {
      let url = `/api/products?page=${pageNum}&limit=12`;
      if (category && category !== 'All') url += `&category=${encodeURIComponent(category)}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        if (pageNum === 1) {
          setProducts(data.products);
        } else {
          setProducts((prev) => [...prev, ...data.products]);
        }
        setTotalCount(data.pagination?.total || data.products.length);
        setHasMore(pageNum < (data.pagination?.pages || 1));
      } else {
        setProducts([]);
        setTotalCount(0);
        setHasMore(false);
      }

    } catch (err) {
      console.error('Error fetching products:', err);
      setProducts([]);
      setTotalCount(0);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchTerm]);

  // Featured slider data only needs loading once, and only if the server render failed
  useEffect(() => {
    if (!initialFailed) return;
    fetch('/api/products?featured=true&limit=10')
      .then((r) => r.json())
      .then((d) => d.success && setFeaturedProducts(d.products))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Links like /?category=Jubba (side menu, shares): applied right after mount.
  // Not using useSearchParams on purpose — it would stop the server-rendered
  // product list from being included in the first HTML.
  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get('category');
    if (cat && cat !== 'All') setSelectedCategory(cat);
  }, []);

  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }
    // Small debounce so typing in search doesn't fire a request per keystroke
    const t = setTimeout(() => {
      setPage(1);
      fetchProducts(selectedCategory, searchTerm, 1);
    }, searchTerm ? 300 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchTerm]);

  // Keep the URL in sync with the selected category so it's shareable/bookmarkable
  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const url = cat === 'All' ? '/' : `/?category=${encodeURIComponent(cat)}`;
    router.replace(url, { scroll: false });
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(selectedCategory, searchTerm, nextPage);
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-950 text-slate-100 overflow-x-hidden">
      {/* Navigation Header */}
      <Header
        searchTerm={searchTerm}
        onSearchChange={(val) => setSearchTerm(val)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">

        {/* Auto-Sliding Featured Strip — edge-to-edge width, starts sliding right automatically on load, owner-controlled via dashboard */}
        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <HeroSlider featuredProducts={featuredProducts} />
        </div>

        {/* Category Filter + Product Grid — 2/4 column responsive, infinite scroll */}
        <ProductGrid
          products={products}
          totalCount={totalCount}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
          loading={loading}
        />
      </main>

      {/* Footer */}
      <footer className="bg-dark-900 border-t border-gold-900/40 text-slate-400 py-8 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <div className="relative w-7 h-7 rounded-full overflow-hidden shrink-0">
              <Image src="/logo.png" alt="KAZRI" fill className="object-cover" />
            </div>
            <div className="flex flex-col leading-none text-left">
              <span className="font-extrabold text-base text-white">MY<span className="text-gold-400">KAZRI</span></span>
              <span className="text-[9px] text-slate-500">Islamic Products Store</span>
            </div>
          </div>

          <div className="text-xs">
            <p>© {new Date().getFullYear()} MYKAZRI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
