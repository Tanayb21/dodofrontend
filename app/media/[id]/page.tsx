'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getMediaById, previewPrice } from '@/services/api';
import { addToCart, getCart, CartItem } from '@/app/cart/page';

export default function MediaDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [media, setMedia]           = useState<any>(null);
  const [imgIdx, setImgIdx]         = useState(0);
  const [startDate, setStart]       = useState('');
  const [endDate, setEnd]           = useState('');
  const [quantity, setQty]          = useState(1);
  const [preview, setPreview]       = useState<any>(null);
  const [previewing, setPreviewing] = useState(false);
  const [error, setError]           = useState('');
  const [added, setAdded]           = useState(false);
  const [inCart, setInCart]         = useState(false);

  useEffect(() => {
    getMediaById(Number(id))
      .then(r => setMedia(r.data))
      .catch(() => router.push('/media'));
  }, [id]);

  useEffect(() => {
    if (media) {
      const cart = getCart();
      setInCart(cart.some(c => c.mediaId === media.id));
    }
  }, [media]);

  const today = new Date().toISOString().split('T')[0];

  const handlePreview = async () => {
    if (!startDate || !endDate) { setError('Please select start and end dates.'); return; }
    setError(''); setPreviewing(true);
    try {
      const res = await previewPrice({ media_id: id, start_date: startDate, end_date: endDate, quantity });
      setPreview(res.data);
    } catch (e: any) { setError(e?.response?.data?.message || 'Error fetching preview'); }
    finally { setPreviewing(false); }
  };

  const handleAddToCart = () => {
    if (!media) return;
    const item: CartItem = {
      mediaId: media.id,
      title: media.title,
      city: media.city,
      location: media.location,
      mediaType: media.media_type,
      pricingType: media.pricing_type,
      basePrice: media.base_price,
      priceOnCall: Boolean(media.price_on_call),
      imageUrl: images[0],
      startDate,
      endDate,
      quantity,
    };
    addToCart(item);
    setInCart(true);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBookNow = () => {
    handleAddToCart();
    router.push('/cart');
  };

  if (!media) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-80">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const images = media.images?.length
    ? media.images.map((i: any) =>
        i.image_url.startsWith('http')
          ? i.image_url
          : `${process.env.NEXT_PUBLIC_API_URL}/storage/${i.image_url}`
      )
    : ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=450&fit=crop'];

  const days = startDate && endDate
    ? Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <Link href="/" className="hover:text-teal-600 transition-colors">Home</Link>
          <span>›</span>
          <Link href="/media" className="hover:text-teal-600 transition-colors">Media</Link>
          <span>›</span>
          <span className="text-gray-600 truncate max-w-40">{media.title}</span>
        </nav>

        <div className="md:grid md:grid-cols-2 md:gap-8">

          {/* ── Left: Image Gallery ──────────────────────────────────── */}
          <div>
            <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-video relative group" id="media-main-image">
              <img src={images[imgIdx]} alt={media.title} className="w-full h-full object-cover" />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button
                    onClick={() => setImgIdx(i => (i + 1) % images.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-4 h-4 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                  <span className="absolute bottom-2 right-2 bg-black/40 text-white text-xs px-2 py-0.5 rounded-full">
                    {imgIdx + 1}/{images.length}
                  </span>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto">
                {images.map((src: string, i: number) => (
                  <button key={i} onClick={() => setImgIdx(i)} id={`media-thumb-${i}`}
                    className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === imgIdx ? 'border-teal-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Vendor card */}
            {media.vendor && (
              <div className="mt-4 bg-white border border-gray-100 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm flex-shrink-0">
                  {media.vendor.agency_name?.charAt(0) || 'V'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{media.vendor.agency_name}</p>
                  <p className="text-xs text-teal-600 font-medium">✓ Verified Vendor</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Details + Booking ─────────────────────────────── */}
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="inline-block bg-teal-50 text-teal-700 text-xs font-semibold px-3 py-1 rounded-full capitalize border border-teal-100">
                {media.media_type}
              </span>
              {media.size && (
                <span className="inline-block bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1 rounded-full">
                  📐 {media.size}
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-gray-900 mb-1">{media.title}</h1>
            <p className="text-gray-500 text-sm flex items-center gap-1 mb-4">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {media.city} · {media.location}
            </p>

            {media.description && (
              <p className="text-gray-600 text-sm mb-4 leading-relaxed bg-gray-50 rounded-xl p-3">{media.description}</p>
            )}

            {/* Price Card */}
            <div className="bg-gradient-to-br from-teal-600 to-teal-700 rounded-2xl p-4 mb-4 text-white">
              {media.price_on_call ? (
                <div>
                  <p className="text-teal-200 text-xs font-semibold uppercase tracking-wide mb-0.5">Pricing</p>
                  <p className="text-2xl font-bold">📞 Price on Call</p>
                  <p className="text-teal-200 text-xs mt-1">Vendor will quote a price after booking.</p>
                </div>
              ) : (
                <div>
                  <p className="text-teal-200 text-xs font-semibold uppercase tracking-wide mb-0.5">Base Price</p>
                  <p className="text-2xl font-bold">₹{media.base_price?.toLocaleString('en-IN')}</p>
                  <p className="text-teal-200 text-xs mt-1 capitalize">per {media.pricing_type}</p>
                </div>
              )}
            </div>

            {/* Booking Box */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
              <h2 className="font-bold text-gray-900 text-sm mb-3">Book This Space</h2>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">From</label>
                  <input id="booking-start" type="date"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                    value={startDate} min={today}
                    onChange={e => { setStart(e.target.value); setPreview(null); }} />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">To</label>
                  <input id="booking-end" type="date"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                    value={endDate} min={startDate || today}
                    onChange={e => { setEnd(e.target.value); setPreview(null); }} />
                </div>
              </div>

              {['unit', 'cpm'].includes(media.pricing_type) && (
                <div className="mb-3">
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
                    {media.pricing_type === 'cpm' ? 'Impressions' : 'Quantity'}
                  </label>
                  <input id="booking-quantity" type="number" min="1"
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                    value={quantity} onChange={e => setQty(Math.max(1, Number(e.target.value)))} />
                </div>
              )}

              <button id="preview-price-btn" onClick={handlePreview} disabled={previewing}
                className="w-full py-2 border border-teal-500 text-teal-600 rounded-xl text-sm font-semibold hover:bg-teal-50 transition-colors mb-3 disabled:opacity-50 flex items-center justify-center gap-1.5">
                {previewing
                  ? <><div className="w-3.5 h-3.5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /> Checking…</>
                  : '🔍 Check Price & Availability'}
              </button>

              {error && (
                <p className="text-red-500 text-xs mb-3 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {error}
                </p>
              )}

              {preview && (
                <div className={`rounded-xl p-3 mb-3 text-sm ${preview.available ? 'bg-teal-50 border border-teal-100' : 'bg-red-50 border border-red-100'}`}>
                  {preview.available ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-teal-600 font-semibold text-xs">✓ Available · {days} day{days > 1 ? 's' : ''}</span>
                        {preview.pricing?.total && (
                          <span className="text-teal-700 font-bold">₹{preview.pricing.total?.toLocaleString('en-IN')}</span>
                        )}
                      </div>
                      {preview.pricing?.formula && <p className="text-gray-400 text-xs mt-1">{preview.pricing.formula}</p>}
                      {preview.pricing?.type === 'price_on_call' && <p className="text-orange-500 text-xs mt-1">Vendor will quote a price after booking.</p>}
                    </>
                  ) : (
                    <span className="text-red-500 font-semibold text-xs">✗ Not available for these dates</span>
                  )}
                </div>
              )}

              <div className="flex gap-2" id="media-detail-actions">
                <button id="add-to-cart-btn" onClick={handleAddToCart}
                  className={`flex-1 py-3 border-2 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-1.5
                    ${added
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : inCart
                        ? 'border-teal-300 text-teal-600 bg-teal-50'
                        : 'border-teal-600 text-teal-600 hover:bg-teal-50'}`}>
                  {added ? '✓ Added!' : inCart ? '✓ In Cart' : (
                    <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg><span>Add to Cart</span></>
                  )}
                </button>
                <button id="book-now-btn" onClick={handleBookNow}
                  className="flex-1 py-3 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700 transition-colors">
                  Book Now →
                </button>
              </div>

              {inCart && (
                <Link href="/cart" className="block text-center text-xs text-teal-600 font-semibold mt-2 hover:underline">
                  View Cart →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
      <MobileBottomNav />
    </div>
  );
}
