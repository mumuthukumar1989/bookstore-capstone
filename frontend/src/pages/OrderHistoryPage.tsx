import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShoppingBag,
  Truck,
  ExternalLink,
} from 'lucide-react';
import { Order } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const OrderHistoryPage: React.FC = () => {
  const { isAuthenticated, openAuthModal, refreshGiftPoints } = useAuth();
  const { openCartDrawer, refreshCart } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const list = await api.orders.getAll();
      setOrders(list);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    fetchOrders();
  }, [isAuthenticated]);

  // Touchpoint 4: Buy It Again
  const handleBuyItAgain = async (orderId: string) => {
    try {
      setProcessingOrderId(orderId);
      const res = await api.orders.buyItAgain(orderId);
      await refreshCart();
      setActionMessage(res.message);
      openCartDrawer();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reorder items');
    } finally {
      setProcessingOrderId(null);
    }
  };

  // Touchpoint 12: Cancel Order within 48 Hours
  const handleCancel = async (order: Order) => {
    const reason = window.prompt(
      `Confirm cancellation for Order #${order.orderNumber} (Allowed within 48 hours):\n\nPlease enter a reason (optional):`,
      'Changed my mind',
    );

    if (reason === null) return; // User pressed Cancel

    try {
      setProcessingOrderId(order.id);
      const res = await api.orders.cancel(order.id, reason);
      setActionMessage(res.message);
      await refreshGiftPoints();
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Cancellation window has expired (48 hours limit)');
    } finally {
      setProcessingOrderId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-3xl text-slate-900">My Orders & Purchases</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track deliveries, re-order with 1-click <strong className="text-brand-600">"Buy It Again"</strong>, or cancel orders within our <strong className="text-emerald-600">48-hour risk-free window</strong>.
          </p>
        </div>

        <Link
          to="/catalogue"
          className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Browse Catalogue</span>
        </Link>
      </div>

      {actionMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionMessage}</span>
          </div>
          <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-slate-600 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="font-serif font-bold text-xl text-slate-900">No Past Orders Found</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You haven't placed any book orders yet. Browse our curated catalogue and make your first purchase!
          </p>
          <Link
            to="/catalogue"
            className="px-6 py-3 bg-brand-600 text-white font-bold text-xs rounded-xl inline-block"
          >
            Start Shopping Books
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden divide-y divide-slate-100"
            >
              {/* Order Card Header */}
              <div className="p-6 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold uppercase text-[10px]">Order Number</span>
                    <span className="font-bold text-slate-900 font-mono">{order.orderNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold uppercase text-[10px]">Order Date</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(order.orderDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold uppercase text-[10px]">Total Paid</span>
                    <span className="font-bold text-slate-900">${Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold uppercase text-[10px]">Status</span>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        order.isCancelled
                          ? 'bg-rose-100 text-rose-700'
                          : order.orderStatus === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-brand-100 text-brand-700'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Touchpoint 4: 1-Click "Buy It Again" Action */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleBuyItAgain(order.id)}
                    disabled={processingOrderId === order.id}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                    title="Add all books from this order to current shopping cart"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{processingOrderId === order.id ? 'Reordering...' : 'Buy It Again'}</span>
                  </button>

                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
                    title="View Receipt"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* 48-Hour Cancellation Countdown Alert Box */}
              {!order.isCancelled && (
                <div className="px-6 py-3 bg-amber-50/80 border-y border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-amber-900 font-semibold">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {order.canCancel ? (
                        <>
                          <strong className="text-amber-950">48-Hour Cancellation Active:</strong>{' '}
                          {order.cancellationTimeRemainingText}
                        </>
                      ) : (
                        <span className="text-slate-500">48-Hour Cancellation window has expired.</span>
                      )}
                    </span>
                  </div>

                  {order.canCancel && (
                    <button
                      onClick={() => handleCancel(order)}
                      disabled={processingOrderId === order.id}
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline shrink-0"
                    >
                      Cancel Order Within 48 hrs →
                    </button>
                  )}
                </div>
              )}

              {/* Items in this order */}
              <div className="p-6 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-4">
                      <div className="w-14 aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                        <img src={item.bookCoverImage} alt={item.bookTitle} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-sm text-slate-900 line-clamp-1">{item.bookTitle}</h3>
                        <p className="text-xs text-slate-500">by {item.bookAuthor}</p>
                        <p className="text-xs text-slate-600 mt-1 font-medium">Qty: {item.quantity}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-sm text-slate-900">${Number(item.totalPrice).toFixed(2)}</p>
                      <p className="text-[10px] text-slate-400">${Number(item.unitPrice).toFixed(2)} each</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Card Footer: Delivery Date & Shipping Destination */}
              <div className="px-6 py-3 bg-slate-50 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
                <span className="flex items-center gap-1.5 font-medium text-slate-700">
                  <Truck className="w-3.5 h-3.5 text-brand-600" />
                  <span>
                    Est. Delivery:{' '}
                    <strong>{new Date(order.estimatedDeliveryDate).toLocaleDateString()}</strong>
                  </span>
                </span>
                <span className="truncate max-w-md">Deliver to: {order.shippingAddressText}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
