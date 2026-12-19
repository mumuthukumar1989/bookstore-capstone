import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Sparkles,
  TrendingUp,
  Award,
  ArrowRight,
  ShieldCheck,
  Clock,
  Truck,
  Cpu,
  Bookmark,
  Briefcase,
  Compass,
  Heart,
  Palette,
} from 'lucide-react';
import { Book, Category, Publisher } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BookCard } from '../components/BookCard';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user, giftPoints } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [bestsellers, setBestsellers] = useState<Book[]>([]);
  const [trendingBooks, setTrendingBooks] = useState<Book[]>([]);
  const [recommendations, setRecommendations] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [cats, pubs, feat, best, trend] = await Promise.all([
          api.categories.getAll(),
          api.publishers.getAll(),
          api.books.getFeatured(),
          api.books.getBestsellers(),
          api.books.getTrending(),
        ]);
        setCategories(cats);
        setPublishers(pubs);
        setFeaturedBooks(feat);
        setBestsellers(best);
        setTrendingBooks(trend);

        if (isAuthenticated) {
          const recs = await api.recommendations.getForYou(8);
          setRecommendations(recs);
        } else {
          // If not logged in, show bestsellers as recommendations
          setRecommendations(best.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'technology-ai':
        return <Cpu className="w-6 h-6 text-brand-500" />;
      case 'fiction-literature':
        return <Bookmark className="w-6 h-6 text-indigo-500" />;
      case 'business-leadership':
        return <Briefcase className="w-6 h-6 text-emerald-500" />;
      case 'science-nature':
        return <Compass className="w-6 h-6 text-cyan-500" />;
      case 'self-help-psychology':
        return <Heart className="w-6 h-6 text-rose-500" />;
      case 'arts-design':
        return <Palette className="w-6 h-6 text-amber-500" />;
      default:
        return <BookOpen className="w-6 h-6 text-brand-500" />;
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 md:p-16 shadow-2xl border border-slate-800">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>AI-Powered E-Commerce Bookstore</span>
          </div>

          <h1 className="font-serif font-black text-4xl sm:text-5xl md:text-6xl text-white tracking-tight leading-tight">
            Discover Stories That <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-brand-200 to-amber-300">Inspire & Empower</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl font-light">
            Browse thousands of hand-curated books across Technology, AI, Fiction, and Leadership.
            Enjoy live delivery estimates, gift point rewards, and our <strong className="text-white font-semibold">48-hour risk-free order cancellation guarantee</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/catalogue"
              className="px-7 py-3.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold rounded-xl text-sm shadow-lg shadow-brand-500/25 flex items-center gap-2 transition-all active:scale-95"
            >
              <span>Explore Full Catalogue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/orders"
              className="px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm border border-slate-700/80 flex items-center gap-2 transition-colors"
            >
              <Clock className="w-4 h-4 text-emerald-400" />
              <span>Order History & 48h Cancel</span>
            </Link>
          </div>

          {/* Quick Features Row */}
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-800/80 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>48h Free Order Cancellation</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Redeem Gift Points for Discounts</span>
            </div>
            <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
              <Truck className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Live Delivery Date Estimator</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Customer Touchpoint 5: Select Category of Products */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif font-bold text-2xl text-slate-900">Explore by Category</h2>
            <p className="text-xs text-slate-500 mt-1">Select a category to view specialized book catalogues</p>
          </div>
          <Link
            to="/catalogue"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalogue?category=${cat.slug}`}
              className="group p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-brand-400 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col items-center text-center gap-2.5"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 group-hover:bg-brand-50 flex items-center justify-center transition-colors">
                {getCategoryIcon(cat.slug)}
              </div>
              <h3 className="font-bold text-xs text-slate-800 group-hover:text-brand-600 line-clamp-1">
                {cat.name}
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                {cat._count?.books || 0} Books
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Customer Touchpoint 6: Browse the Brands / Publishers */}
      <section className="p-6 bg-slate-900 rounded-2xl text-white space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-brand-400 uppercase">Trusted Brands & Publishers</span>
            <h3 className="font-serif font-bold text-lg text-white">Browse by Leading Imprints</h3>
          </div>
          <span className="text-xs text-slate-400 hidden sm:inline">6 Premium Global Brands</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {publishers.map((pub) => (
            <Link
              key={pub.id}
              to={`/catalogue?publisher=${pub.slug}`}
              className="p-3.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 rounded-xl flex flex-col items-center justify-center text-center gap-1 group transition-all"
            >
              <span className="font-bold text-xs text-slate-200 group-hover:text-brand-300">
                {pub.name}
              </span>
              <span className="text-[10px] text-slate-400">{pub._count?.books || 0} titles</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Recommendation Engine: "Recommends items based on Order History" */}
      {recommendations.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-2xl text-slate-900">
                  {isAuthenticated ? `Recommended for ${user?.name}` : 'Recommended Bestsellers'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isAuthenticated
                    ? 'AI personalized picks matching your reading tastes and order history'
                    : 'Top customer favorites selected for you'}
                </p>
              </div>
            </div>
            <Link
              to="/catalogue"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>See more</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.slice(0, 4).map((book) => (
              <BookCard key={book.id} book={book} showReason={true} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Featured Catalogue Books */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif font-bold text-2xl text-slate-900">Featured Releases</h2>
            <p className="text-xs text-slate-500 mt-1">Curated masterpieces with expedited tentative delivery</p>
          </div>
          <Link
            to="/catalogue?isFeatured=true"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>View All Featured</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {featuredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* 6. Bestsellers and Trending */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif font-bold text-2xl text-slate-900">Top Bestsellers & Trending</h2>
            <p className="text-xs text-slate-500 mt-1">Most ordered titles across all categories</p>
          </div>
          <Link
            to="/catalogue?isBestseller=true"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>See Bestseller List</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {bestsellers.slice(0, 8).map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
    </div>
  );
};
