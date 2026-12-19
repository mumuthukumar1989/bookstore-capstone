import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Clock,
  Award,
  ChevronRight,
  BookOpen,
  Calendar,
  Layers,
  Globe,
  CheckCircle2,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Book, Review } from '../types';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { BookCard } from '../components/BookCard';
import { DeliveryBadge } from '../components/DeliveryBadge';

export const BookDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { isAuthenticated, openAuthModal } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    if (!id) return;
    window.scrollTo(0, 0);

    const loadBookData = async () => {
      try {
        setIsLoading(true);
        const [bookData, related, reviewList] = await Promise.all([
          api.books.getById(id),
          api.books.getRelated(id),
          api.reviews.getByBookId(id),
        ]);
        setBook(bookData);
        setRelatedBooks(related);
        setReviews(reviewList);
      } catch (err) {
        console.error('Failed to load book details:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadBookData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!book) return;
    setIsAdding(true);
    await addToCart(book.id, quantity);
    setIsAdding(false);
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    if (!book) return;

    try {
      setIsSubmittingReview(true);
      const created = await api.reviews.create({
        bookId: book.id,
        rating: newRating,
        comment: newComment,
      });
      setReviews([created, ...reviews]);
      setNewComment('');
      // refresh book rating
      const updated = await api.books.getById(book.id);
      setBook(updated);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading || !book) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading book details...</p>
      </div>
    );
  }

  const discountPercent =
    book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : 0;

  return (
    <div className="space-y-12 pb-20">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/catalogue" className="hover:text-brand-600">Catalogue</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {book.category && (
          <>
            <Link to={`/catalogue?category=${book.category.slug}`} className="hover:text-brand-600">
              {book.category.name}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="font-semibold text-slate-800 truncate max-w-xs">{book.title}</span>
      </nav>

      {/* Main Product Info (Touchpoint 7: Select product tagged with tentative delivery date) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm">
        {/* Cover Image Column */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-slate-100">
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
            />
            {book.isBestseller && (
              <span className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded shadow">
                Bestseller
              </span>
            )}
            {discountPercent > 0 && (
              <span className="absolute top-3 right-3 bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded shadow">
                Save {discountPercent}%
              </span>
            )}
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Authentic Original Copy</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-brand-600" />
              <span>48h Free Cancellation</span>
            </span>
          </div>
        </div>

        {/* Details & Purchase Actions Column */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category & Publisher Header */}
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-600">
              <Link to={`/catalogue?category=${book.category?.slug}`} className="hover:underline">
                {book.category?.name}
              </Link>
              <span>•</span>
              <Link to={`/catalogue?publisher=${book.publisher?.slug}`} className="text-slate-500 hover:underline">
                {book.publisher?.name}
              </Link>
            </div>

            {/* Title & Subtitle */}
            <div>
              <h1 className="font-serif font-black text-3xl sm:text-4xl text-slate-900 leading-tight">
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="text-base text-slate-500 font-medium mt-1">{book.subtitle}</p>
              )}
              <p className="text-sm text-slate-700 mt-2 font-medium">
                by <span className="font-bold text-slate-900">{book.author}</span>
              </p>
            </div>

            {/* Rating Summary */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(book.rating) ? 'fill-current' : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-slate-900">{Number(book.rating).toFixed(1)}</span>
              <span className="text-xs text-slate-400">({book.reviewCount} customer reviews)</span>
            </div>

            {/* Price Box */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                ${Number(book.price).toFixed(2)}
              </span>
              {book.originalPrice && book.originalPrice > book.price && (
                <>
                  <span className="text-base text-slate-400 line-through">
                    ${Number(book.originalPrice).toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                    Save ${Number(book.originalPrice - book.price).toFixed(2)} ({discountPercent}%)
                  </span>
                </>
              )}
            </div>

            {/* Touchpoint 7: Tentative Delivery Date Highlight */}
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
              <div className="p-2 bg-emerald-600 text-white rounded-xl shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-emerald-950">
                  {book.tentativeDeliveryText || `Estimated Delivery in ${book.deliveryDaysEstimate} days`}
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Order today and receive tagged tentative delivery tracking upon checkout confirmation.
                </p>
              </div>
            </div>

            {/* Book Description */}
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2">Description</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{book.description}</p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Format</span>
                <span className="font-bold text-slate-800">{book.format}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Pages</span>
                <span className="font-bold text-slate-800">{book.pages || 'N/A'} pages</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Language</span>
                <span className="font-bold text-slate-800">{book.language}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Stock Status</span>
                <span className={`font-bold ${book.stockQuantity > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {book.stockQuantity > 0 ? `${book.stockQuantity} in stock` : 'Out of Stock'}
                </span>
              </div>
            </div>
          </div>

          {/* Add to Basket Action Bar */}
          <div className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-300">Quantity:</span>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="bg-slate-800 border border-slate-700 text-white text-sm font-bold rounded-xl px-3 py-2"
              >
                {[...Array(Math.min(10, book.stockQuantity || 1))].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isAdding || book.stockQuantity <= 0}
              className="w-full sm:w-auto px-8 py-3.5 bg-brand-500 hover:bg-brand-400 text-slate-950 font-bold rounded-xl text-sm shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isAdding ? 'Adding to Basket...' : `Add to Basket • $${(book.price * quantity).toFixed(2)}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Customer Touchpoint 7: Related products appear for selection */}
      {relatedBooks.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">You May Also Like</span>
              <h2 className="font-serif font-bold text-2xl text-slate-900">Related Books in this Collection</h2>
            </div>
            <Link
              to={`/catalogue?category=${book.category?.slug}`}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Explore Genre →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedBooks.slice(0, 4).map((relBook) => (
              <BookCard key={relBook.id} book={relBook} />
            ))}
          </div>
        </section>
      )}

      {/* Ratings & Reviews Section */}
      <section className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-6">
          <div>
            <h2 className="font-serif font-bold text-2xl text-slate-900">Customer Reviews & Ratings</h2>
            <p className="text-xs text-slate-500 mt-1">Verified customer ratings for {book.title}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-2xl font-black text-slate-900">{Number(book.rating).toFixed(1)} / 5</p>
              <p className="text-[11px] text-slate-400">Based on {reviews.length} reviews</p>
            </div>
          </div>
        </div>

        {/* Add Review Form */}
        <form onSubmit={handlePostReview} className="bg-slate-50 p-6 rounded-2xl border border-slate-200/80 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-600" />
            <span>Leave a Review for this Book</span>
          </h3>

          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-700">Rating:</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setNewRating(star)}
                  className={`p-1 rounded ${star <= newRating ? 'text-amber-400' : 'text-slate-300'}`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-slate-700">{newRating} Stars</span>
          </div>

          <textarea
            required
            rows={3}
            placeholder="Share your thoughts on this book's plot, style, or lessons..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
          />

          <button
            type="submit"
            disabled={isSubmittingReview}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
          >
            {isSubmittingReview ? 'Submitting...' : 'Post Customer Review'}
          </button>
        </form>

        {/* Reviews List */}
        <div className="space-y-4 divide-y divide-slate-100">
          {reviews.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">Be the first customer to review this book!</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="pt-4 first:pt-0 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 font-bold text-xs flex items-center justify-center">
                      {rev.user?.name.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-bold text-slate-800">{rev.user?.name || 'Verified Buyer'}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current' : 'text-slate-200'}`}
                    />
                  ))}
                </div>

                {rev.comment && <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
