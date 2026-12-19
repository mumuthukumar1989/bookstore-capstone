import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Package,
  Truck,
  Clock,
  ArrowRight,
  ShieldCheck,
  Award,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { Order } from '../types';
import { api } from '../services/api';

export const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.orders
      .getById(id)
      .then(setOrder)
      .catch((err) => console.error('Failed to load order:', err))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleCancelOrder = async () => {
    if (!order) return;
    if (!window.confirm(`Are you sure you want to cancel Order ${order.orderNumber}? (Allowed within 48 hours)`)) {
      return;
    }

    try {
      setIsCancelling(true);
      const res = await api.orders.cancel(order.id, 'Customer requested cancellation from Confirmation Page');
      setOrder(res.cancelledOrder);
      setCancelMessage(res.message);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading || !order) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading order confirmation...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Success Hero Banner */}
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-slate-900 text-white p-8 sm:p-12 rounded-3xl shadow-xl space-y-4 text-center">
        <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto text-emerald-200">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <h1 className="font-serif font-black text-3xl sm:text-4xl text-white">
          {order.isCancelled ? 'Order Has Been Cancelled' : 'Payment & Purchase Confirmed!'}
        </h1>

        <p className="text-emerald-100 text-sm max-w-lg mx-auto">
          {order.isCancelled
            ? `Order #${order.orderNumber} was successfully cancelled within the 48-hour policy window. Any redeemed gift points have been refunded.`
            : `Thank you for your purchase! Order #${order.orderNumber} is confirmed and scheduled for delivery.`}
        </p>

        <div className="inline-flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-mono text-emerald-300">
          <span>Order Reference: {order.orderNumber}</span>
        </div>
      </div>

      {cancelMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{cancelMessage}</span>
        </div>
      )}

      {/* 48-Hour Cancellation Countdown Box */}
      {!order.isCancelled && (
        <div className="p-6 bg-amber-50 border border-amber-200 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-950 font-bold text-sm">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>48-Hour Order Cancellation Window Active</span>
            </div>
            <p className="text-xs text-amber-800">
              {order.cancellationTimeRemainingText} (Cancel until:{' '}
              {new Date(order.canCancelUntil).toLocaleString()})
            </p>
          </div>

          <button
            onClick={handleCancelOrder}
            disabled={isCancelling || !order.canCancel}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all disabled:opacity-50 shrink-0"
          >
            {isCancelling ? 'Processing Cancellation...' : 'Cancel Order (Full Refund)'}
          </button>
        </div>
      )}

      {/* Order Details & Summary Card */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm space-y-8">
        {/* Estimated Delivery Tracking */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-600 text-white rounded-xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Estimated Delivery Date</p>
              <p className="font-serif font-bold text-lg text-slate-900">
                {new Date(order.estimatedDeliveryDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-200 text-slate-800">
            Status: {order.orderStatus}
          </div>
        </div>

        {/* Ordered Books List */}
        <div className="space-y-4">
          <h2 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Purchased Books ({order.items.length})</h2>

          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-14 aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                    <img src={item.bookCoverImage} alt={item.bookTitle} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-sm text-slate-900 line-clamp-1">{item.bookTitle}</h3>
                    <p className="text-xs text-slate-500">by {item.bookAuthor}</p>
                    <p className="text-xs text-slate-600 mt-1 font-medium">Quantity: {item.quantity}</p>
                  </div>
                </div>

                <p className="font-bold text-sm text-slate-900">${Number(item.totalPrice).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Payment Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">Shipping Destination</span>
            <p className="font-semibold text-slate-800 leading-relaxed">{order.shippingAddressText}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">Payment Details</span>
            <p className="font-semibold text-slate-800">Method: {order.paymentMethod.replace('_', ' ')}</p>
            <p className="font-bold text-emerald-600">Total Paid: ${Number(order.totalAmount).toFixed(2)}</p>
            {order.pointsRedeemed > 0 && (
              <p className="text-amber-700 font-semibold">
                🎁 Redeemed {order.pointsRedeemed} points (${Number(order.pointsDiscountAmount).toFixed(2)} savings)
              </p>
            )}
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <Link
            to="/orders"
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm text-center transition-colors"
          >
            View Order History & Buy It Again
          </Link>

          <Link
            to="/catalogue"
            className="w-full sm:w-auto px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm text-center flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue Browsing Books</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
