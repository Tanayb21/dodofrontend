'use client';
import { useEffect, useState } from 'react';
import { adminGetBookings, adminSetBookingStatus, adminGenerateInvoice } from '@/services/api';

const STATUS_BADGE: Record<string, string> = {
  pending:   'bg-orange-100 text-orange-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-500',
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [generating, setGenerating] = useState<number | null>(null);

  const load = (status?: string) => {
    setLoading(true);
    adminGetBookings(status === 'all' ? undefined : status)
      .then(r => setBookings(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const changeFilter = (f: string) => { setFilter(f); load(f); };

  const setStatus = async (id: number, status: string) => {
    await adminSetBookingStatus(id, status);
    load(filter === 'all' ? undefined : filter);
  };

  const handleGenerateInvoice = async (id: number) => {
    setGenerating(id);
    try {
      await adminGenerateInvoice(id);
      load(filter === 'all' ? undefined : filter);
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Failed to generate invoice');
    } finally {
      setGenerating(null);
    }
  };

  const totalRevenue = bookings
    .filter(b => b.status === 'confirmed')
    .reduce((s: number, b: any) => s + (b.vendor_quoted_price ?? b.total_price ?? 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {bookings.length} total · Revenue: <strong className="text-teal-700">₹{totalRevenue.toLocaleString('en-IN')}</strong>
          </p>
        </div>
        <div className="flex gap-2" id="booking-filter-tabs">
          {['all', 'pending', 'confirmed', 'cancelled'].map(f => (
            <button key={f} onClick={() => changeFilter(f)} id={`booking-filter-${f}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors
                ${filter === f ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="bookings-table">
        {loading ? (
          <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : bookings.length === 0 ? (
          <p className="p-8 text-center text-gray-400">No bookings found</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {['Reference', 'Customer', 'Media', 'Dates', 'Amount', 'Status', 'Invoice', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: any) => (
                <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors" id={`booking-row-${b.id}`}>
                  <td className="px-4 py-3.5 font-mono text-xs text-gray-600">{b.booking_reference}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-gray-900 text-xs">{b.user?.name}</p>
                    <p className="text-xs text-gray-400">{b.user?.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-700 max-w-32 truncate">{b.media?.title || '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">
                    {b.start_date}<br/>{b.end_date}
                  </td>
                  <td className="px-4 py-3.5">
                    {b.price_on_call && !(b.vendor_quoted_price ?? b.total_price)
                      ? <span className="text-orange-500 text-xs font-medium">On Call</span>
                      : <span className="font-bold text-teal-700 text-sm">₹{(b.vendor_quoted_price ?? b.total_price)?.toLocaleString('en-IN')}</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[b.status] || 'bg-gray-100 text-gray-600'}`}>
                      {b.status}
                    </span>
                  </td>
                  {/* Invoice Column */}
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1.5 items-center">
                      {b.invoice_number ? (
                        <>
                          <a
                            href={`${process.env.NEXT_PUBLIC_API_URL}/api/admin/bookings/${b.id}/invoice`}
                            target="_blank" rel="noreferrer"
                            id={`download-invoice-${b.id}`}
                            className="px-2 py-1 bg-pink-600 text-white rounded-lg text-xs font-semibold hover:bg-pink-700 transition-colors"
                          >
                            ↓ PDF
                          </a>
                          <button
                            onClick={() => handleGenerateInvoice(b.id)}
                            disabled={generating === b.id}
                            id={`regenerate-invoice-${b.id}`}
                            className="px-2 py-1 border border-gray-200 text-gray-500 rounded-lg text-xs hover:bg-gray-50 transition-colors disabled:opacity-50"
                          >
                            {generating === b.id ? '...' : '↻'}
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleGenerateInvoice(b.id)}
                          disabled={generating === b.id}
                          id={`generate-invoice-${b.id}`}
                          className="px-2.5 py-1 bg-pink-100 text-pink-700 rounded-lg text-xs font-semibold hover:bg-pink-200 transition-colors disabled:opacity-50"
                        >
                          {generating === b.id ? 'Generating...' : 'Generate'}
                        </button>
                      )}
                    </div>
                  </td>
                  {/* Actions Column */}
                  <td className="px-4 py-3.5">
                    <div className="flex gap-1.5">
                      {b.status === 'pending' && (
                        <button id={`confirm-booking-${b.id}`} onClick={() => setStatus(b.id, 'confirmed')}
                          className="px-2.5 py-1 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700">
                          Confirm
                        </button>
                      )}
                      {b.status !== 'cancelled' && (
                        <button id={`cancel-booking-${b.id}`} onClick={() => setStatus(b.id, 'cancelled')}
                          className="px-2.5 py-1 border border-red-200 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-50">
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
