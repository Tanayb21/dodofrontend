'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getVendorBookings, quotePrice } from '@/services/api';

const STATUS_COLORS: Record<string, string> = {
  pending:   'bg-orange-100 text-orange-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-500',
};

export default function VendorBookings() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [quoteId, setQuoteId]   = useState<number | null>(null);
  const [quoteVal, setQuoteVal] = useState('');
  const [quoting, setQuoting]   = useState(false);

  const load = async () => {
    setLoading(true);
    try { const r = await getVendorBookings(); setBookings(r.data); }
    catch { router.push('/login'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleQuote = async (id: number) => {
    if (!quoteVal) return;
    setQuoting(true);
    try {
      await quotePrice(id, Number(quoteVal));
      setQuoteId(null); setQuoteVal('');
      await load();
    } catch (e: any) { alert(e?.response?.data?.message || 'Error'); }
    finally { setQuoting(false); }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-sm text-gray-500 mt-0.5">{bookings.length} total bookings on your media</p>
        </div>
        <div className="flex gap-2" id="vendor-booking-filters">
          {['all', 'pending', 'confirmed', 'cancelled'].map(f => (
            <button key={f} onClick={() => setFilter(f)} id={`filter-${f}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors
                ${filter === f ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">📭</p>
          <p className="font-semibold">No bookings found</p>
        </div>
      ) : (
        <div className="space-y-3" id="vendor-bookings-list">
          {filtered.map((b: any) => (
            <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4" id={`booking-${b.id}`}>
              <div className="flex items-start gap-4">
                {/* Media thumb */}
                <div className="w-20 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                  <img src={b.media?.images?.[0]
                    ? `${process.env.NEXT_PUBLIC_API_URL}/storage/${b.media.images[0].image_url}`
                    : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200'}
                    alt="" className="w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{b.media?.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        👤 {b.user?.name} &nbsp;·&nbsp; 📧 {b.user?.email}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        📅 {b.start_date} → {b.end_date} &nbsp;·&nbsp; Ref: {b.booking_reference}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}>
                      {b.status}
                    </span>
                  </div>

                  {/* Price / Quote */}
                  <div className="mt-3">
                    {b.price_on_call ? (
                      !b.vendor_quoted_price ? (
                        quoteId === b.id ? (
                          <div className="flex gap-2 items-center" id={`quote-form-${b.id}`}>
                            <span className="text-xs font-medium text-gray-600">₹</span>
                            <input type="number" placeholder="Enter your price" value={quoteVal}
                              onChange={e => setQuoteVal(e.target.value)}
                              className="flex-1 max-w-xs border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-teal-500" />
                            <button onClick={() => handleQuote(b.id)} id={`quote-submit-${b.id}`} disabled={quoting}
                              className="px-4 py-1.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 disabled:opacity-60">
                              {quoting ? '...' : 'Send Quote'}
                            </button>
                            <button onClick={() => { setQuoteId(null); setQuoteVal(''); }}
                              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50">✕</button>
                          </div>
                        ) : (
                          <button id={`assign-price-${b.id}`} onClick={() => setQuoteId(b.id)}
                            className="flex items-center gap-2 px-4 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600 transition-colors">
                            📞 Assign Price to Customer
                          </button>
                        )
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-teal-700 font-bold">₹{b.vendor_quoted_price?.toLocaleString('en-IN')}</p>
                          <span className="text-xs text-gray-400">(Quoted · awaiting customer payment)</span>
                        </div>
                      )
                    ) : (
                      <p className="text-teal-700 font-bold">₹{(b.total_price)?.toLocaleString('en-IN')}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
