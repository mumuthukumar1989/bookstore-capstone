import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, SlidersHorizontal, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { Book, Category, Publisher } from '../types';
import { api } from '../services/api';
import { BookCard } from '../components/BookCard';

export const CataloguePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL state
  const selectedCategory = searchParams.get('category') || '';
  const selectedPublisher = searchParams.get('publisher') || '';
  const searchQuery = searchParams.get('search') || '';
  const selectedSort = searchParams.get('sortBy') || 'popularity';
  const selectedFormat = searchParams.get('format') || '';
  const currentPage = Number(searchParams.get('page')) || 1;

  // Data state
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Load filter options
  useEffect(() => {
    Promise.all([api.categories.getAll(), api.publishers.getAll()])
      .then(([cats, pubs]) => {
        setCategories(cats);
        setPublishers(pubs);
      })
      .catch(() => {});
  }, []);

  // Fetch books matching current query params
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setIsLoading(true);
        const params: Record<string, any> = {
          page: currentPage,
          limit: 12,
          sortBy: selectedSort,
        };

        if (searchQuery) params.search = searchQuery;
        if (selectedCategory) params.category = selectedCategory;
        if (selectedPublisher) params.publisher = selectedPublisher;
        if (selectedFormat) params.format = selectedFormat;

        const res = await api.books.getAll(params);
        setBooks(res.data);
        setTotalPages(res.meta.totalPages);
        setTotalBooks(res.meta.total);
      } catch (err) {
        console.error('Failed to load catalogue books:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBooks();
  }, [selectedCategory, selectedPublisher, searchQuery, selectedSort, selectedFormat, currentPage]);

  const updateParam = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1'); // Reset to page 1
    setSearchParams(newParams);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = !!(selectedCategory || selectedPublisher || searchQuery || selectedFormat);

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Search Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="font-serif font-bold text-3xl text-slate-900">
            {searchQuery
              ? `Results for "${searchQuery}"`
              : selectedCategory
              ? `${categories.find((c) => c.slug === selectedCategory)?.name || 'Category'} Books`
              : selectedPublisher
              ? `Books by ${publishers.find((p) => p.slug === selectedPublisher)?.name || 'Publisher'}`
              : 'Complete Book Catalogue'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Showing <strong className="text-slate-800">{totalBooks}</strong> book titles ready for delivery
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Sort Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Sort by:</span>
            <select
              value={selectedSort}
              onChange={(e) => updateParam('sortBy', e.target.value)}
              className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg px-3 py-2 focus:outline-none focus:border-brand-500"
            >
              <option value="popularity">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
              <option value="newest">Newest Releases</option>
            </select>
          </div>

          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Active Filter Pills Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 p-3 bg-brand-50/60 rounded-xl border border-brand-100 text-xs">
          <span className="font-bold text-brand-900">Active Filters:</span>

          {selectedCategory && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-brand-200 text-brand-800 rounded-lg font-medium">
              Category: {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
              <button onClick={() => updateParam('category', '')} className="text-slate-400 hover:text-rose-500">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {selectedPublisher && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-brand-200 text-brand-800 rounded-lg font-medium">
              Publisher: {publishers.find((p) => p.slug === selectedPublisher)?.name || selectedPublisher}
              <button onClick={() => updateParam('publisher', '')} className="text-slate-400 hover:text-rose-500">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {selectedFormat && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-brand-200 text-brand-800 rounded-lg font-medium">
              Format: {selectedFormat}
              <button onClick={() => updateParam('format', '')} className="text-slate-400 hover:text-rose-500">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          {searchQuery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-brand-200 text-brand-800 rounded-lg font-medium">
              Search: "{searchQuery}"
              <button onClick={() => updateParam('search', '')} className="text-slate-400 hover:text-rose-500">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}

          <button
            onClick={handleClearAll}
            className="text-xs font-bold text-rose-600 hover:underline ml-auto"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Grid: Sidebar + Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filter (Touchpoints 5 & 6) */}
        <aside className="hidden md:block space-y-6">
          {/* Categories Filter (Touchpoint 5) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Categories</h3>
            <div className="space-y-1">
              <button
                onClick={() => updateParam('category', '')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                  !selectedCategory
                    ? 'bg-brand-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>All Categories</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateParam('category', cat.slug)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-brand-600 text-white font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${selectedCategory === cat.slug ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {cat._count?.books || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Publishers / Brands Filter (Touchpoint 6) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Publishers & Brands</h3>
            <div className="space-y-1">
              <button
                onClick={() => updateParam('publisher', '')}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                  !selectedPublisher
                    ? 'bg-brand-600 text-white font-bold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>All Publishers</span>
              </button>
              {publishers.map((pub) => (
                <button
                  key={pub.id}
                  onClick={() => updateParam('publisher', pub.slug)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                    selectedPublisher === pub.slug
                      ? 'bg-brand-600 text-white font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{pub.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${selectedPublisher === pub.slug ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {pub._count?.books || 0}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Format Filter */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Format</h3>
            <div className="space-y-1">
              {['', 'Paperback', 'Hardcover', 'E-Book'].map((fmt) => (
                <button
                  key={fmt || 'all'}
                  onClick={() => updateParam('format', fmt)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-colors ${
                    selectedFormat === fmt
                      ? 'bg-brand-600 text-white font-bold'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{fmt || 'All Formats'}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Book Grid */}
        <div className="md:col-span-3 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 h-80 animate-pulse" />
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <p className="text-slate-400 font-serif text-lg">No books found matching your current filter criteria.</p>
              <button
                onClick={handleClearAll}
                className="px-4 py-2 bg-brand-600 text-white font-bold text-xs rounded-xl"
              >
                Reset Filters & View All
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                onClick={() => updateParam('page', String(Math.max(1, currentPage - 1)))}
                disabled={currentPage <= 1}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs font-bold text-slate-700 px-4">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => updateParam('page', String(Math.min(totalPages, currentPage + 1)))}
                disabled={currentPage >= totalPages}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
