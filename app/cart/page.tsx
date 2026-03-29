'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { previewPrice, createBooking } from '@/services/api';

export interface CartItem {
  mediaId: number;
  title: string;
  city: string;
  location: string;
  mediaType: string;
  pricingType: string;
  basePrice: number;
  priceOnCall: boolean;
  imageUrl: string;
  startDate: string;
  endDate: string;
  quantity: number;
}

export const CART_KEY = 'dodo_cart';

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart-updated'));
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  const existing = cart.findIndex(c => c.mediaId === item.mediaId);
  if (existing >= 0) cart[existing] = item;
  else cart.push(item);
  saveCart(cart);
}

export function removeFromCart(mediaId: number) {
  saveCart(getCart().filter(c => c.mediaId !== mediaId));
}

export function getCartCount(): number {
  return getCart().length;
}

// ─── Price Preview Card ────────────────────────────────────────────────────────
function CartItemCard({
  item,
  onUpdate,
  onRemove,
}: {
  item: CartItem;
  onUpdate: (updated: CartItem) => void;
  onRemove: () => void;
}) {
  const [preview, setPreview] = useState<any>(null);
  const [previewing, setPreviewing] = useState(false);
  const [localItem, setLocalItem] = useState<CartItem>(item);
  const today = new Date().toISOString().split('T')[0];

  const set = (key: keyof CartItem, val: any) => {
    const updated = { ...localItem, [key]: val };
    setLocalItem(updated);
    onUpdate(updated);
    setPreview(null);
  };

  const fetchPreview = useCallback(async () => {
    if (!localItem.startDate || !localItem.endDate) return;
    setPreviewing(true);
    try {
      const res = await previewPrice({
        media_id: localItem.mediaId,
        start_date: localItem.startDate,
        end_date: localItem.endDate,
        quantity: localItem.quantity,
      });
      setPreview(res.data);
    } catch { setPreview(null); }
    finally { setPreviewing(false); }
  }, [localItem.mediaId, localItem.startDate, localItem.endDate, localItem.quantity]);

  useEffect(() => { fetchPreview(); }, [fetchPreview]);

  const days = localItem.startDate && localItem.endDate
    ? Math.max(1, Math.ceil((new Date(localItem.endDate).getTime() - new Date(localItem.startDate).getTime()) / 86400000) + 1)
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex gap-4 p-4">
        <div className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gray-100">
          <img src={localItem.imageUrl} alt={localItem.title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block bg-teal-100 text-teal-700 text-[10px] font-semibold px-2 py-0.5 rounded-full mb-1 uppercase tracking-wide">
                {localItem.mediaType}
              </span>
              <h3 className="font-bold text-gray-900 text-sm leading-tight line-clamp-1">{localItem.title}</h3>
              <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {localItem.city} · {localItem.location}
              </p>
            </div>
            <button onClick={onRemove} className="text-gray-300 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-50 flex-shrink-0" title="Remove">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>

          {/* Price */}
          <div className="mt-2">
            {localItem.priceOnCall ? (
              <span className="text-orange-500 text-xs font-semibold">📞 Price on Call</span>
            ) : (
              <span className="text-teal-700 font-bold text-sm">
                ₹{localItem.basePrice?.toLocaleString('en-IN')}
                <span className="text-gray-400 font-normal text-xs"> / {localItem.pricingType}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Date & Quantity Selectors */}
      <div className="px-4 pb-4 border-t border-gray-50 pt-3 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">From</label>
            <input
              type="date"
              value={localItem.startDate}
              min={today}
              onChange={e => set('startDate', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">To</label>
            <input
              type="date"
              value={localItem.endDate}
              min={localItem.startDate || today}
              onChange={e => set('endDate', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 bg-gray-50"
            />
          </div>
        </div>

        {['unit', 'cpm'].includes(localItem.pricingType) && (
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
              {localItem.pricingType === 'cpm' ? 'Impressions' : 'Quantity'}
            </label>
            <input
              type="number" min={1}
              value={localItem.quantity}
              onChange={e => set('quantity', Math.max(1, Number(e.target.value)))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-teal-500 bg-gray-50"
            />
          </div>
        )}

        {/* Price Preview Result */}
        {previewing && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <div className="w-3 h-3 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
            Calculating price…
          </div>
        )}
        {preview && !previewing && (
          <div className={`rounded-xl p-3 text-xs flex items-center justify-between ${preview.available ? 'bg-teal-50 border border-teal-100' : 'bg-red-50 border border-red-100'}`}>
            <div>
              {preview.available
                ? <span className="text-teal-600 font-semibold flex items-center gap-1">✓ Available · {days} day{days > 1 ? 's' : ''}</span>
                : <span className="text-red-500 font-semibold">✗ Not available for these dates</span>}
              {preview.pricing?.formula && <p className="text-gray-400 mt-0.5">{preview.pricing.formula}</p>}
              {preview.pricing?.type === 'price_on_call' && <p className="text-orange-500 mt-0.5">Vendor will quote price after booking</p>}
            </div>
            {preview.pricing?.total && (
              <span className="text-teal-700 font-bold text-sm ml-3 flex-shrink-0">
                ₹{preview.pricing.total?.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Cart Page ────────────────────────────────────────────────────────────
export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('');

  useEffect(() => {
    setItems(getCart());
    const handler = () => setItems(getCart());
    window.addEventListener('cart-updated', handler);
    return () => window.removeEventListener('cart-updated', handler);
  }, []);

  const updateItem = (idx: number, updated: CartItem) => {
    const next = [...items];
    next[idx] = updated;
    setItems(next);
    saveCart(next);
  };

  const removeItem = (idx: number) => {
    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    saveCart(next);
  };

  const handleCheckout = async () => {
    // Validate all items have dates
    const missing = items.find(i => !i.startDate || !i.endDate);
    if (missing) { setError(`Please select dates for "${missing.title}"`); return; }

    setError(''); setBooking(true);

    try {
      // Create bookings sequentially, collect IDs
      const bookingIds: number[] = [];

      for (const item of items) {
        setStep(`Booking "${item.title}"…`);
        const res = await createBooking({
          media_id: item.mediaId,
          start_date: item.startDate,
          end_date: item.endDate,
          quantity: item.quantity,
        });
        bookingIds.push(res.data.booking.id);
      }

      // Clear cart
      saveCart([]);

      // If single item → go directly to checkout
      // If multiple → go to bookings list
      if (bookingIds.length === 1) {
        router.push(`/checkout/${bookingIds[0]}`);
      } else {
        router.push('/bookings');
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to create booking. Please try again.');
      setBooking(false);
      setStep('');
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-400 text-sm mb-6">Add advertising spaces to get started</p>
          <Link href="/media" className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition-colors">
            Browse Media
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Cart</h1>
            <p className="text-xs text-gray-400 mt-0.5">{items.length} item{items.length > 1 ? 's' : ''} · Set dates &amp; proceed to book</p>
          </div>
          <button
            onClick={() => { saveCart([]); setItems([]); }}
            className="text-xs text-red-400 hover:text-red-600 font-medium border border-red-100 hover:border-red-300 px-3 py-1.5 rounded-lg transition-colors"
          >
            Clear All
          </button>
        </div>

        {/* Cart Items */}
        <div className="space-y-4 mb-6" id="cart-items">
          {items.map((item, idx) => (
            <CartItemCard
              key={item.mediaId}
              item={item}
              onUpdate={updated => updateItem(idx, updated)}
              onRemove={() => removeItem(idx)}
            />
          ))}
        </div>

        {/* Tip for multiple items */}
        {items.length > 1 && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4 flex gap-2 text-xs text-blue-600">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Multiple items will each be booked separately. You'll pay for each booking individually.</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-600 text-sm flex gap-2">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Progress */}
        {booking && step && (
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 mb-4 flex gap-2 items-center text-teal-700 text-sm">
            <div className="w-4 h-4 border-2 border-teal-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            {step}
          </div>
        )}

        {/* Checkout Button */}
        <button
          id="cart-checkout-btn"
          onClick={handleCheckout}
          disabled={booking}
          className="w-full py-4 bg-teal-600 text-white rounded-2xl font-bold text-base hover:bg-teal-700 transition-all disabled:opacity-60 shadow-lg shadow-teal-100 flex items-center justify-center gap-2"
        >
          {booking ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Processing…
            </>
          ) : (
            <>
              Proceed to Checkout
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </>
          )}
        </button>
        <p className="text-center text-xs text-gray-400 mt-3">🔒 Secure checkout powered by Razorpay</p>
      </div>
      <MobileBottomNav />
    </div>
  );
}
