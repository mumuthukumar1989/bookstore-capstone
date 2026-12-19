import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Check } from 'lucide-react';
import { Book } from '../types';
import { useCart } from '../context/CartContext';
import { DeliveryBadge } from './DeliveryBadge';

interface BookCardProps {
  book: Book;
  showReason?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({ book, showReason = false }) => {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    await addToCart(book.id, 1);
    setIsAdding(false);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const discountPercent =
    book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : 0;

  return (
    <div className="group relative flex flex-col bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-brand-300 transition-all duration-200 overflow-hidden">
      {/* Recommendation reason tag if passed */}
      {showReason && book.recommendationReason && (
        <div className="bg-brand-50 border-b border-brand-100 text-brand-800 text-[11px] font-semibold px-3 py-1 flex items-center justify-between">
          <span className="truncate">✨ {book.recommendationReason}</span>
        </div>
      )}

      {/* Book Cover Image Container */}
      <Link to={`/book/${book.id}`} className="relative block aspect-[3/4] bg-slate-100 overflow-hidden">
        <img
          src={book.coverImage}
          alt={book.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Badges on cover */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
          {book.isBestseller && (
            <span className="bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow">
              Bestseller
            </span>
          )}
          {book.isFeatured && !book.isBestseller && (
            <span className="bg-brand-600 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow">
              Featured
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
              Save {discountPercent}%
            </span>
          )}
        </div>

        {/* Format Badge */}
        <div className="absolute bottom-2 right-2">
          <span className="bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded">
            {book.format}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-4 justify-between gap-3">
        <div>
          {/* Category & Publisher tags */}
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span className="font-medium text-brand-600">{book.category?.name || 'General'}</span>
            <span>•</span>
            <span className="truncate">{book.publisher?.name || 'Publisher'}</span>
          </div>

          {/* Title */}
          <Link
            to={`/book/${book.id}`}
            className="font-serif font-bold text-slate-900 hover:text-brand-600 line-clamp-2 text-base leading-snug transition-colors"
            title={book.title}
          >
            {book.title}
          </Link>

          {/* Author */}
          <p className="text-xs text-slate-600 mt-1 line-clamp-1">by <span className="font-medium text-slate-800">{book.author}</span></p>

          {/* Ratings */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="text-xs font-bold text-slate-800">{Number(book.rating).toFixed(1)}</span>
            <span className="text-xs text-slate-400">({book.reviewCount})</span>
          </div>

          {/* Tentative Delivery Date Badge */}
          <div className="mt-2.5">
            <DeliveryBadge text={book.tentativeDeliveryText} days={book.deliveryDaysEstimate} />
          </div>
        </div>

        {/* Pricing & Add to Basket Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-slate-900">${Number(book.price).toFixed(2)}</span>
              {book.originalPrice && book.originalPrice > book.price && (
                <span className="text-xs text-slate-400 line-through">${Number(book.originalPrice).toFixed(2)}</span>
              )}
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={isAdding || book.stockQuantity <= 0}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : book.stockQuantity <= 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-brand-600 hover:bg-brand-700 text-white active:scale-95'
            }`}
            title={book.stockQuantity <= 0 ? 'Out of Stock' : 'Add to Basket'}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : isAdding ? (
              <span className="animate-pulse">Adding...</span>
            ) : book.stockQuantity <= 0 ? (
              <span>Out of Stock</span>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
