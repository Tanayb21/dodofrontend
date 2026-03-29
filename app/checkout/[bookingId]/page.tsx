'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getBooking, createOrder, verifyPayment, failedPayment, downloadInvoiceBlob } from '@/services/api';

declare global { interface Window { Razorpay: any } }

function SuccessScreen({ booking }: { booking: any }) {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 max-w-sm w-full text-center" id="payment-success">
        {/* Animated checkmark */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 bg-green-100 rounded-full animate-ping opacity-30" />
          <div className="relative w-20 h-20 bg-gradient-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-black text-gray-900 mb-1">Payment Successful!</h1>
        <p className="text-gray-500 text-sm mb-1">🎉 Your booking is confirmed</p>
        {booking?.booking_reference && (
          <div className="inline-block bg-teal-50 border border-teal-200 rounded-xl px-4 py-2 mt-2 mb-6">
            <p className="text-[10px] text-teal-500 font-semibold uppercase tracking-wide">Booking Reference</p>
            <p className="text-teal-800 font-bold text-sm font-mono">{booking.booking_reference}</p>
          </div>
        )}

        <div className="space-y-2">
          <button id="go-bookings" onClick={() => router.push('/bookings')}
            className="w-full py-3 bg-teal-600 text-white rounded-xl font-bold text-sm hover:bg-teal-700 transition-colors">
            View My Bookings
          </button>
          <Link href="/media"
            className="block w-full py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
            Browse More Media
          </Link>
        </div>

        <p className="text-xs text-gray-400 mt-4">A confirmation has been recorded in your account.</p>
      </div>
    </div>
  );
}

function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
            i < current ? 'text-teal-600' : i === current ? 'bg-teal-600 text-white' : 'text-gray-400'
          }`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
              i < current ? 'bg-teal-100 text-teal-600' : i === current ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-400'
            }`}>
              {i < current ? '✓' : i + 1}
            </span>
            {step}
          </div>
          {i < steps.length - 1 && <div className={`w-6 h-0.5 ${i < current ? 'bg-teal-400' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  );
}

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState<any>(null);
  const [paying, setPaying]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(true);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  useEffect(() => {
    getBooking(Number(bookingId))
      .then(r => { setBooking(r.data); setLoadingBooking(false); })
      .catch(() => router.push('/bookings'));
  }, [bookingId]);

  const loadRazorpay = (): Promise<boolean> =>
    new Promise(resolve => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePay = async () => {
    setError(''); setPaying(true);
    const ok = await loadRazorpay();
    if (!ok) { setError('Failed to load payment gateway. Please refresh.'); setPaying(false); return; }

    try {
      const orderRes = await createOrder(Number(bookingId));
      const { order_id, amount, key_id } = orderRes.data;

      const options = {
        key: key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: Math.round(amount * 100),
        currency: 'INR',
        name: 'DODO Digital',
        description: `Booking #${booking?.booking_reference}`,
        order_id,
        handler: async (response: any) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            // Refresh booking to get latest state
            const updated = await getBooking(Number(bookingId));
            setBooking(updated.data);
            setSuccess(true);
          } catch {
            setError('Payment verification failed. Please contact support.');
          }
          setPaying(false);
        },
        prefill: { email: '', contact: '' },
        theme: { color: '#0d9488' },
        modal: {
          ondismiss: async () => {
            await failedPayment(order_id).catch(() => {});
            setError('Payment cancelled. Your booking is still pending.');
            setPaying(false);
          },
        },
      };

      new window.Razorpay(options).open();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to create order. Please try again.');
      setPaying(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loadingBooking) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Loading your booking…</p>
      </div>
    </div>
  );

  // ── Success screen ───────────────────────────────────────────────────────
  if (success) return <SuccessScreen booking={booking} />;

  const payable = booking.vendor_quoted_price ?? booking.total_price;
  const isOnCall = booking.price_on_call;
  const isConfirmed = booking.status === 'confirmed';
  const awaitingQuote = isOnCall && !payable;

  const mediaImage = booking.media?.images?.[0]
    ? booking.media.images[0].image_url.startsWith('http')
      ? booking.media.images[0].image_url
      : `${process.env.NEXT_PUBLIC_API_URL}/storage/${booking.media.images[0].image_url}`
    : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop';

  // Calculate duration
  const days = booking.start_date && booking.end_date
    ? Math.max(1, Math.ceil((new Date(booking.end_date).getTime() - new Date(booking.start_date).getTime()) / 86400000) + 1)
    : 1;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-black text-gray-900">Checkout</h1>
          <p className="text-sm text-gray-400 mt-1">Review your booking and complete payment</p>
        </div>

        <StepIndicator steps={['Cart', 'Review', 'Payment']} current={isConfirmed ? 3 : 1} />

        <div className="md:grid md:grid-cols-5 md:gap-6">

          {/* ── Left: Booking Details ─────────────────────────────────── */}
          <div className="md:col-span-3 space-y-4">

            {/* Media Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="checkout-summary">
              <div className="relative h-40 bg-gray-100">
                <img src={mediaImage} alt={booking.media?.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <span className="bg-teal-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide capitalize">
                    {booking.media?.media_type}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h2 className="font-bold text-gray-900">{booking.media?.title}</h2>
                <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
                  {booking.media?.city} · {booking.media?.location}
                </p>
              </div>
            </div>

            {/* Booking Summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                Booking Details
              </h3>

              <div className="space-y-3">
                {[
                  { label: 'Reference', value: booking.booking_reference, mono: true },
                  { label: 'Campaign Dates', value: `${booking.start_date} → ${booking.end_date}` },
                  { label: 'Duration', value: `${days} day${days > 1 ? 's' : ''}` },
                  { label: 'Quantity', value: booking.quantity || 1 },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-xs text-gray-400 font-medium">{row.label}</span>
                    <span className={`text-xs font-semibold text-gray-800 ${row.mono ? 'font-mono bg-gray-50 px-2 py-0.5 rounded-lg' : ''}`}>
                      {row.value}
                    </span>
                  </div>
                ))}

                {/* Status Badge */}
                <div className="flex items-center justify-between py-2">
                  <span className="text-xs text-gray-400 font-medium">Status</span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    isConfirmed ? 'bg-green-100 text-green-700' :
                    booking.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {booking.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '🔒', label: '256-bit SSL' },
                { icon: '⚡', label: 'Instant Confirm' },
                { icon: '📄', label: 'PDF Invoice' },
              ].map(b => (
                <div key={b.label} className="bg-white border border-gray-100 rounded-xl p-3 text-center">
                  <p className="text-lg mb-0.5">{b.icon}</p>
                  <p className="text-[10px] font-semibold text-gray-500">{b.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Payment Panel ─────────────────────────────────── */}
          <div className="md:col-span-2 mt-4 md:mt-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-4">
              <h3 className="font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                Payment Summary
              </h3>

              {/* Price Breakdown */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Booking amount</span>
                  <span className="font-medium text-gray-700">
                    {awaitingQuote ? '—' : payable ? `₹${payable?.toLocaleString('en-IN')}` : 'Price on Call'}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>GST / Taxes</span>
                  <span className="font-medium text-gray-700">Included</span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-900">Total Payable</span>
                  {awaitingQuote ? (
                    <span className="text-orange-500 font-bold text-sm">Awaiting Quote</span>
                  ) : payable ? (
                    <span className="text-teal-700 font-black text-xl">₹{payable?.toLocaleString('en-IN')}</span>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-red-600 text-xs flex gap-2">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {error}
                </div>
              )}

              {/* CTA */}
              {isConfirmed ? (
                <div className="space-y-2">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                    <p className="text-green-700 font-bold text-sm">✓ Booking Paid & Confirmed</p>
                  </div>
                  {booking.invoice_number && (
                    <button
                      onClick={async () => {
                        setDownloadingInvoice(true);
                        try { await downloadInvoiceBlob(booking.id, booking.invoice_number); }
                        catch { alert('Failed to download invoice.'); }
                        finally { setDownloadingInvoice(false); }
                      }}
                      disabled={downloadingInvoice}
                      className="flex items-center justify-center gap-2 w-full py-3 border-2 border-teal-500 text-teal-600 rounded-xl font-semibold text-sm hover:bg-teal-50 transition-colors disabled:opacity-50"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      {downloadingInvoice ? 'Downloading...' : 'Download Invoice'}
                    </button>
                  )}
                  <button onClick={() => router.push('/bookings')}
                    className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition-colors">
                    View All Bookings
                  </button>
                </div>
              ) : awaitingQuote ? (
                <div className="space-y-3">
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-3">
                    <p className="text-orange-700 font-semibold text-xs text-center">⏳ Waiting for vendor to quote a price</p>
                    <p className="text-orange-500 text-[10px] text-center mt-1">You'll be able to pay once the vendor responds</p>
                  </div>
                  <button onClick={() => router.push('/bookings')}
                    className="w-full py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
                    Back to Bookings
                  </button>
                </div>
              ) : (
                <button id="pay-now-btn" onClick={handlePay} disabled={paying}
                  className="w-full py-4 bg-teal-600 text-white rounded-xl font-black text-base hover:bg-teal-700 transition-all disabled:opacity-60 shadow-lg shadow-teal-100 flex items-center justify-center gap-2">
                  {paying ? (
                    <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing…</>
                  ) : (
                    <><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>Pay ₹{payable?.toLocaleString('en-IN')}</>
                  )}
                </button>
              )}

              {/* Razorpay badge */}
              {!isConfirmed && !awaitingQuote && (
                <div className="flex items-center justify-center gap-2 mt-3">
                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  <p className="text-[10px] text-gray-400">Secured by Razorpay · 256-bit SSL</p>
                </div>
              )}
            </div>

            {/* Back link */}
            <Link href="/bookings" className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors mt-3 justify-center">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              Back to My Bookings
            </Link>
          </div>
        </div>
      </div>
      <MobileBottomNav />
    </div>
  );
}
