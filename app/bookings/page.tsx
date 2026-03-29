'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getBookings, cancelBooking, downloadInvoiceBlob } from '@/services/api';
import Link from 'next/link';

const STATUS_COLORS: Record<string, string> = {
  pending:   'bg-orange-100 text-orange-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-500',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<number | null>(null);
  const router = useRouter();

  const load = async () => {
    setLoading(true);
    try { const r = await getBookings(); setBookings(r.data); }
    catch { router.push('/login'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return;
    try { await cancelBooking(id); load(); }
    catch (e: any) { alert(e?.response?.data?.message || 'Error'); }
  };

  const handleDownloadInvoice = async (id: number, invoiceNumber?: string) => {
    setDownloading(id);
    try { await downloadInvoiceBlob(id, invoiceNumber); }
    catch { alert('Failed to download invoice. Please try again.'); }
    finally { setDownloading(null); }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold text-gray-900 mb-5">My Bookings</h1>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-28 animate-pulse" />)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg mb-2">No bookings yet</p>
            <Link href="/media" className="text-teal-600 font-semibold text-sm">Browse media →</Link>
          </div>
        ) : (
          <div className="space-y-3" id="bookings-list">
            {bookings.map((b: any) => (
              <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4 items-start" id={`booking-${b.id}`}>
                {/* Media image */}
                <div className="flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={b.media?.images?.[0]
                      ? b.media.images[0].image_url.startsWith('http')
                        ? b.media.images[0].image_url
                        : `${process.env.NEXT_PUBLIC_API_URL}/storage/${b.media.images[0].image_url}`
                      : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&h=120&fit=crop'}
                    alt={b.media?.title} className="w-full h-full object-cover" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-sm text-gray-900 truncate">{b.media?.title}</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{b.start_date} → {b.end_date}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Ref: {b.booking_reference}</p>

                  {/* Price */}
                  {b.price_on_call && !b.vendor_quoted_price
                    ? <p className="text-xs text-orange-500 font-medium mt-1">⏳ Awaiting vendor quote</p>
                    : <p className="text-sm font-bold text-teal-700 mt-1">₹{(b.vendor_quoted_price ?? b.total_price)?.toLocaleString('en-IN')}</p>}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {b.status === 'pending' && (
                    <>
                      <Link href={`/checkout/${b.id}`} id={`pay-${b.id}`}
                        className="text-xs font-semibold px-3 py-1.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-center">
                        {b.price_on_call && !b.vendor_quoted_price ? 'View' : 'Pay'}
                      </Link>
                      <button id={`cancel-${b.id}`} onClick={() => handleCancel(b.id)}
                        className="text-xs font-semibold px-3 py-1.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                        Cancel
                      </button>
                    </>
                  )}
                  {b.status === 'confirmed' && b.invoice_number && (
                    <button
                      onClick={() => handleDownloadInvoice(b.id, b.invoice_number)}
                      disabled={downloading === b.id}
                      id={`invoice-${b.id}`}
                      className="text-xs font-semibold px-3 py-1.5 border border-teal-200 text-teal-600 rounded-lg hover:bg-teal-50 text-center disabled:opacity-50">
                      {downloading === b.id ? 'Downloading...' : 'Invoice ↓'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <MobileBottomNav />
    </div>
  );
}
