import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeItem, clearCart, isLoading } = useCart();

  const items = cart?.items || [];
  const summary = cart?.summary;

  if (items.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="font-serif font-bold text-2xl text-slate-900">Your Shopping Basket is Empty</h2>
        <p className="text-slate-500 text-sm max-w-sm">
          Looks like you haven't added any books to your cart yet. Explore our bestseller catalogue and find your next great read!
        </p>
        <Link
          to="/catalogue"
          className="mt-4 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Browse Book Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-3xl text-slate-900">Shopping Basket</h1>
          <p className="text-xs text-slate-500 mt-1">Review your selected items and estimated delivery dates</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Basket</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Alert */}
          {summary && (
            <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-brand-900 font-semibold">
                <Truck className="w-4 h-4 text-brand-600" />
                <span>
                  {summary.amountForFreeShipping > 0
                    ? `Add $${summary.amountForFreeShipping.toFixed(2)} more for Free Shipping!`
                    : '🎉 You have unlocked Free Standard Shipping on this order!'}
                </span>
              </div>
              <span className="font-bold text-brand-700">${summary.subtotal.toFixed(2)} / $35.00</span>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Link
                    to={`/book/${item.book.id}`}
                    className="w-16 sm:w-20 aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden shrink-0 border border-slate-200"
                  >
                    <img
                      src={item.book.coverImage}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-brand-600 uppercase">
                      {item.book.category?.name || 'Book'}
                    </span>
                    <Link
                      to={`/book/${item.book.id}`}
                      className="font-serif font-bold text-base text-slate-900 hover:text-brand-600 block line-clamp-1"
                    >
                      {item.book.title}
                    </Link>
                    <p className="text-xs text-slate-500">by {item.book.author} ({item.book.format})</p>
                    <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 pt-1">
                      <Truck className="w-3.5 h-3.5" />
                      <span>{item.book.tentativeDeliveryText || 'Arrives in 3 business days'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  {/* Quantity Controls */}
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={isLoading}
                      className="p-2 hover:bg-slate-200 text-slate-600 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3.5 py-1 text-xs font-bold text-slate-900">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={isLoading || item.quantity >= item.availableStock}
                      className="p-2 hover:bg-slate-200 text-slate-600 disabled:opacity-40 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="font-bold text-base text-slate-900">${item.lineTotal.toFixed(2)}</p>
                    <p className="text-[10px] text-slate-400">${item.unitPrice.toFixed(2)} each</p>
                  </div>

                  {/* Delete Item */}
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping Books</span>
          </Link>
        </div>

        {/* Order Summary Box */}
        {summary && (
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-6 sticky top-24">
              <h2 className="font-serif font-bold text-xl text-slate-900">Order Summary</h2>

              <div className="space-y-3 text-xs text-slate-600 border-b border-slate-100 pb-4">
                <div className="flex justify-between">
                  <span>Items Subtotal ({summary.totalItems} books)</span>
                  <span className="font-bold text-slate-900">${summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Shipping</span>
                  <span className="font-bold text-slate-900">
                    {summary.shippingFee === 0 ? (
                      <span className="text-emerald-600 uppercase font-bold">Free</span>
                    ) : (
                      `$${summary.shippingFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Sales Tax (8%)</span>
                  <span className="font-bold text-slate-900">${summary.estimatedTax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-extrabold text-slate-900">
                <span>Estimated Total</span>
                <span className="text-xl text-brand-600">${summary.estimatedTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl text-sm shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="space-y-2 pt-2 text-[11px] text-slate-500">
                <div className="flex items-center gap-2 text-emerald-700 font-medium">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Eligible for 48-Hour Full Order Cancellation</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>Redeem gift points on the next checkout step</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
