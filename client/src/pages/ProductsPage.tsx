import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Category, Product } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProductCard } from '../components/products/ProductCard';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function ProductsPage() {
  useDocumentTitle(
    'Hardware & Software Catalog',
    'Browse Meridian workstations, zero-trust networking appliances, acoustic pods, and enterprise software.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStockOnly, setInStockOnly] = useState(
    searchParams.get('inStock') === 'true'
  );
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));
  const [filtersOpen, setFiltersOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 250);

  useEffect(() => {
    apiRequest<{ categories: Category[] }>('/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debouncedSearch) next.set('search', debouncedSearch);
    if (category && category !== 'all') next.set('category', category);
    if (sort && sort !== 'featured') next.set('sort', sort);
    if (minPrice) next.set('minPrice', minPrice);
    if (maxPrice) next.set('maxPrice', maxPrice);
    if (inStockOnly) next.set('inStock', 'true');
    if (minRating) next.set('minRating', minRating);
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [
    debouncedSearch,
    category,
    sort,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    page,
    setSearchParams,
  ]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<{
      products: Product[];
      pagination: { total: number; totalPages: number };
    }>('/products', {
      params: {
        search: debouncedSearch,
        category,
        sort,
        minPrice,
        maxPrice,
        inStock: inStockOnly ? 'true' : '',
        minRating,
        page,
        limit: 9,
      },
    })
      .then((data) => {
        if (!active) return;
        setProducts(data.products);
        setTotal(data.pagination.total);
        setTotalPages(Math.max(1, data.pagination.totalPages));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    debouncedSearch,
    category,
    sort,
    minPrice,
    maxPrice,
    inStockOnly,
    minRating,
    page,
  ]);

  const clearFilters = () => {
    setSearchInput('');
    setCategory('all');
    setSort('featured');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setMinRating('');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Banner */}
      <section className="bg-navy-950 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="blue" className="bg-blue-500/20 text-blue-200 border-blue-400/30">
            Enterprise Catalog
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Compute, Security &amp; Workspace Systems
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            Direct institutional procurement with real-time inventory, transparent specifications, and volume-ready fulfillment.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Search & Sort Toolbar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-enterprise-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product name, SKU, or technology..."
              aria-label="Search products"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-semibold text-slate-500">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
              >
                <option value="featured">Featured &amp; Top Rated</option>
                <option value="newest">Newest Releases</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Customer Rating</option>
              </select>
            </div>

            <span className="text-xs font-medium text-slate-500">
              {total} {total === 1 ? 'system' : 'systems'}
            </span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Sidebar Filters */}
          <aside
            className={`lg:col-span-3 space-y-6 ${
              filtersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-enterprise-sm space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-navy-900">
                  Refine Systems
                </h2>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </h3>
                <div className="mt-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('all');
                      setPage(1);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                      category === 'all'
                        ? 'bg-navy-900 font-semibold text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>All Systems</span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.slug);
                        setPage(1);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        category === cat.slug
                          ? 'bg-navy-900 font-semibold text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span
                        className={`text-xs ${
                          category === cat.slug ? 'text-blue-300' : 'text-slate-400'
                        }`}
                      >
                        {cat._count?.products ?? 0}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Price Range (USD)
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Minimum price"
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Maximum price"
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Minimum Rating */}
              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Minimum Rating
                </h3>
                <select
                  value={minRating}
                  onChange={(e) => {
                    setMinRating(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Minimum rating"
                  className="mt-2.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                >
                  <option value="">Any rating</option>
                  <option value="4.5">4.5 stars &amp; up</option>
                  <option value="4">4.0 stars &amp; up</option>
                </select>
              </div>

              {/* Availability */}
              <div className="border-t border-slate-100 pt-5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => {
                      setInStockOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    Ready to ship (In stock only)
                  </span>
                </label>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {(category !== 'all' || debouncedSearch || minPrice || maxPrice || inStockOnly) && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {category !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setCategory('all')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700"
                  >
                    Category: {category} <X className="h-3 w-3" />
                  </button>
                )}
                {debouncedSearch && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-semibold text-violet-700"
                  >
                    Query: &ldquo;{debouncedSearch}&rdquo; <X className="h-3 w-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700"
                  >
                    In Stock <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <ProductCardSkeleton key={idx} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-enterprise-sm">
                <h3 className="font-display text-lg font-bold text-navy-900">
                  No matching systems found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try widening your price filters or clearing your search query.
                </p>
                <Button variant="primary" className="mt-5" onClick={clearFilters}>
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <span className="px-4 text-sm font-medium text-slate-600">
                      Page {page} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
