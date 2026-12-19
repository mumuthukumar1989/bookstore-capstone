import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Award,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Truck,
  Clock,
  ArrowRight,
  Lock,
  Building,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { Address, PaymentMethod } from '../types';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, giftPoints, openAuthModal, refreshGiftPoints } = useAuth();
  const { cart, refreshCart } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // New Address Form State
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    addressType: 'Home',
    isDefault: true,
  });

  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }

    const loadAddresses = async () => {
      try {
        const list = await api.addresses.getAll();
        setAddresses(list);
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
        } else {
          setShowNewAddressForm(true);
        }
      } catch (err) {
        console.error('Failed to load addresses:', err);
      }
    };

    loadAddresses();
  }, [isAuthenticated]);

  const items = cart?.items || [];
  const summary = cart?.summary;

  if (items.length === 0 && !isProcessing) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-serif font-bold text-2xl text-slate-900">Your basket is empty</h2>
        <Link to="/catalogue" className="px-6 py-2.5 bg-brand-600 text-white font-bold text-xs rounded-xl inline-block">
          Explore Books
        </Link>
      </div>
    );
  }

  // Calculate live discounts
  const subtotal = summary?.subtotal || 0;
  const shippingFee = summary?.shippingFee || 0;
  const tax = summary?.estimatedTax || 0;
  const grossTotal = subtotal + shippingFee + tax;

  // Max points can redeem: cannot exceed dollar total
  const maxPointsAllowed = Math.min(giftPoints, Math.ceil(grossTotal / 0.1));
  const pointsDiscount = Number((Math.min(pointsToRedeem, maxPointsAllowed) * 0.1).toFixed(2));
  const finalTotal = Math.max(0, Number((grossTotal - pointsDiscount).toFixed(2)));

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.addresses.create(newAddress);
      setAddresses([...addresses, created]);
      setSelectedAddressId(created.id);
      setShowNewAddressForm(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select or add a delivery address to proceed.');
      return;
    }

    setError(null);
    setIsProcessing(true);

    try {
      const order = await api.orders.checkout({
        addressId: selectedAddressId,
        paymentMethod: selectedPaymentMethod,
        pointsToRedeem: Math.min(pointsToRedeem, maxPointsAllowed),
        deliveryInstructions,
      });

      await refreshCart();
      await refreshGiftPoints();
      navigate(`/order-confirmation/${order.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Title */}
      <div>
        <h1 className="font-serif font-bold text-3xl text-slate-900">Checkout & Payment</h1>
        <p className="text-xs text-slate-500 mt-1">Complete your order securely with instant confirmation</p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Address Selection + Payment Options + Points */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Touchpoint 9: Select the address for delivery */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-slate-900">Select Delivery Address</h2>
                  <p className="text-xs text-slate-500">Choose where your books will be delivered</p>
                </div>
              </div>

              {!showNewAddressForm && (
                <button
                  onClick={() => setShowNewAddressForm(true)}
                  className="flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Address</span>
                </button>
              )}
            </div>

            {/* Saved Addresses List */}
            {!showNewAddressForm && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between gap-3 ${
                      selectedAddressId === addr.id
                        ? 'border-brand-600 bg-brand-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${selectedAddressId === addr.id ? 'text-brand-600' : 'text-slate-400'}`} />
                        <span className="font-bold text-xs text-slate-900">{addr.fullName}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded">
                          {addr.addressType}
                        </span>
                      </div>
                      {selectedAddressId === addr.id && (
                        <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {addr.street}, {addr.city}, {addr.state} {addr.zipCode}, {addr.country}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">📞 {addr.phone}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Add New Address Form Modal/Inline */}
            {showNewAddressForm && (
              <form onSubmit={handleCreateAddress} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">Add New Shipping Address</h3>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowNewAddressForm(false)}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Cancel & Select Saved
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Full Name</label>
                    <input
                      type="text"
                      required
                      value={newAddress.fullName}
                      onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                      placeholder="John Doe"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                    <input
                      type="tel"
                      required
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      placeholder="+1 (555) 019-2834"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      placeholder="452 Broadway, Apt 4B"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      placeholder="New York"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">State / Province</label>
                    <input
                      type="text"
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      placeholder="NY"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ZIP / Postal Code</label>
                    <input
                      type="text"
                      required
                      value={newAddress.zipCode}
                      onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                      placeholder="10013"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Address Type</label>
                    <select
                      value={newAddress.addressType}
                      onChange={(e) => setNewAddress({ ...newAddress, addressType: e.target.value })}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                    >
                      <option value="Home">Home</option>
                      <option value="Office">Office / Work</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm"
                >
                  Save and Use Address
                </button>
              </form>
            )}
          </div>

          {/* 2. Touchpoint 10: Redeem Gift Points */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-slate-900">Redeem Loyalty Gift Points</h2>
                <p className="text-xs text-slate-500">Apply your reward points for instant checkout savings (1 point = $0.10)</p>
              </div>
            </div>

            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-600" />
                  <span className="font-bold text-sm text-amber-950">
                    Your Points Balance: <strong>{giftPoints} Points</strong> (${(giftPoints * 0.1).toFixed(2)})
                  </span>
                </div>
                <p className="text-xs text-amber-800">
                  You can redeem up to <strong>{maxPointsAllowed} points</strong> (${(maxPointsAllowed * 0.1).toFixed(2)} discount) on this order.
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="number"
                  min={0}
                  max={maxPointsAllowed}
                  value={pointsToRedeem}
                  onChange={(e) => setPointsToRedeem(Math.min(maxPointsAllowed, Math.max(0, Number(e.target.value))))}
                  className="w-24 p-2 bg-white border border-amber-300 rounded-xl text-sm font-bold text-center focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPointsToRedeem(maxPointsAllowed)}
                  className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shrink-0"
                >
                  Max Apply
                </button>
              </div>
            </div>

            {pointsToRedeem > 0 && (
              <p className="text-xs text-emerald-700 font-bold">
                ✓ Applied {pointsToRedeem} points = <strong>${pointsDiscount.toFixed(2)} savings</strong> on your total!
              </p>
            )}
          </div>

          {/* 3. Touchpoint 10: Initiate Payment with the Right Option */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-slate-900">Select Payment Method</h2>
                <p className="text-xs text-slate-500">Encrypted and simulated payment processing</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'CREDIT_CARD', label: 'Credit Card', icon: <CreditCard className="w-4 h-4" /> },
                { id: 'DEBIT_CARD', label: 'Debit Card', icon: <CreditCard className="w-4 h-4" /> },
                { id: 'UPI', label: 'UPI / QR Pay', icon: <Smartphone className="w-4 h-4" /> },
                { id: 'NET_BANKING', label: 'Net Banking', icon: <Building className="w-4 h-4" /> },
                { id: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: <Wallet className="w-4 h-4" /> },
                { id: 'GIFT_POINTS', label: 'Full Gift Points', icon: <Award className="w-4 h-4" /> },
              ].map((method) => (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => setSelectedPaymentMethod(method.id as PaymentMethod)}
                  className={`p-3.5 rounded-2xl border-2 flex items-center gap-2.5 text-xs font-bold transition-all ${
                    selectedPaymentMethod === method.id
                      ? 'border-brand-600 bg-brand-50 text-brand-900 shadow-sm'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className={selectedPaymentMethod === method.id ? 'text-brand-600' : 'text-slate-400'}>
                    {method.icon}
                  </span>
                  <span>{method.label}</span>
                </button>
              ))}
            </div>

            {/* Delivery Instructions note */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Instructions (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Leave package by the porch door or call upon arrival"
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Place Order CTA */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-6 sticky top-24">
            <h2 className="font-serif font-bold text-xl text-slate-900">Payment Breakdown</h2>

            {/* Items summary */}
            <div className="space-y-3 max-h-48 overflow-y-auto divide-y divide-slate-100 pr-1 text-xs">
              {items.map((it) => (
                <div key={it.id} className="pt-2 first:pt-0 flex justify-between gap-2">
                  <span className="text-slate-700 line-clamp-1">{it.quantity}x {it.book.title}</span>
                  <span className="font-bold text-slate-900 shrink-0">${it.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="font-bold text-slate-900">
                  {shippingFee === 0 ? <span className="text-emerald-600 uppercase font-bold">Free</span> : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (8%)</span>
                <span className="font-bold text-slate-900">${tax.toFixed(2)}</span>
              </div>
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>Gift Points Discount ({pointsToRedeem} pts)</span>
                  <span>-${pointsDiscount.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline text-base font-extrabold text-slate-900">
              <span>Final Total</span>
              <span className="text-2xl text-brand-600">${finalTotal.toFixed(2)}</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              <span>{isProcessing ? 'Authorizing & Placing Order...' : `Pay & Place Order • $${finalTotal.toFixed(2)}`}</span>
            </button>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-[11px] text-emerald-900">
              <p className="font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-700" />
                <span>48-Hour Order Cancellation Window</span>
              </p>
              <p className="text-emerald-800">
                You can cancel this order with a 100% refund within 48 hours of placement directly from your Order History.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
