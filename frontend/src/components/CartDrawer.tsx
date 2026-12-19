import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const { cart, isCartDrawerOpen, closeCartDrawer, updateQuantity, removeItem, clearCart, isLoading } = useCart();

  if (!isCartDrawerOpen) return null;

  const items = cart?.items || [];
  const summary = cart?.summary;

  const handleCheckout = () => {
    closeCartDrawer();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={closeCartDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-400" />
              <h2 className="font-bold text-base">Shopping Basket</h2>
              <span className="bg-brand-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {summary?.totalItems || 0}
              </span>
            </div>
            <button
              onClick={closeCartDrawer}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          {summary && summary.subtotal > 0 && (
            <div className="bg-brand-50 border-b border-brand-100 px-6 py-2.5 text-xs">
              {summary.amountForFreeShipping > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex justify-between font-medium text-brand-900">
                    <span>Add <strong className="text-brand-600">${summary.amountForFreeShipping.toFixed(2)}</strong> for Free Delivery!</span>
                    <span>${summary.subtotal.toFixed(2)} / $35.00</span>
                  </div>
                  <div className="w-full h-1.5 bg-brand-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (summary.subtotal / 35) * 100)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>🎉 You qualified for FREE Standard Delivery!</span>
                </div>
              )}
            </div>
          )}

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">Your basket is empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mt-1">
                  Discover our curated collection of books and add your favorites to get started!
                </p>
                <Link
                  to="/catalogue"
                  onClick={closeCartDrawer}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  Explore Catalogue
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                  <Link
                    to={`/book/${item.book.id}`}
                    onClick={closeCartDrawer}
                    className="w-16 h-22 aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200"
                  >
                    <img
                      src={item.book.coverImage}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/book/${item.book.id}`}
                          onClick={closeCartDrawer}
                          className="font-serif font-bold text-sm text-slate-900 hover:text-brand-600 line-clamp-1"
                        >
                          {item.book.title}
                        </Link>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.book.author}</p>
                      <p className="text-xs text-emerald-600 font-medium mt-1">
                        🚚 {item.book.tentativeDeliveryText || 'Arrives in 3 days'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={isLoading}
                          className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 py-1 text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={isLoading || item.quantity >= item.availableStock}
                          className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 disabled:opacity-40 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">${item.lineTotal.toFixed(2)}</p>
                        {item.quantity > 1 && (
                          <p className="text-[10px] text-slate-400">${item.unitPrice.toFixed(2)} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer / Checkout CTA */}
          {items.length > 0 && summary && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">${summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-900">
                    {summary.shippingFee === 0 ? (
                      <span className="text-emerald-600 font-bold uppercase">Free</span>
                    ) : (
                      `$${summary.shippingFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-semibold text-slate-900">${summary.estimatedTax.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-bold text-slate-900">
                  <span>Estimated Total</span>
                  <span className="text-lg text-brand-600">${summary.estimatedTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Eligible for 48-Hour Order Cancellation & Full Refund</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
