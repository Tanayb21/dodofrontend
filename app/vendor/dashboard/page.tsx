'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getVendorProfile, getVendorMedia, getVendorBookings } from '@/services/api';

export default function VendorOverview() {
  const router = useRouter();
  const [profile, setProfile]   = useState<any>(null);
  const [media, setMedia]       = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([getVendorProfile(), getVendorMedia(), getVendorBookings()])
      .then(([p, m, b]) => { setProfile(p.data); setMedia(m.data); setBookings(b.data); })
      .catch(() => router.push('/login'));
  }, []);

  if (!profile) return (
    <div className="flex items-center justify-center h-80">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const pending   = bookings.filter(b => b.status === 'pending');
  const revenue   = confirmed.reduce((s, b) => s + (b.vendor_quoted_price ?? b.total_price ?? 0), 0);
  const pendingPoc = pending.filter(b => b.price_on_call && !b.vendor_quoted_price);

  const stats = [
    { label: 'Active Media',     value: media.filter(m => m.status === 'active').length,  icon: '📺', color: 'bg-teal-100', href: '/vendor/dashboard/media' },
    { label: 'Pending Bookings', value: pending.length,   icon: '⏳', color: 'bg-orange-100', href: '/vendor/dashboard/bookings' },
    { label: 'Confirmed',        value: confirmed.length, icon: '✅', color: 'bg-green-100',  href: '/vendor/dashboard/bookings' },
    { label: 'Total Revenue',    value: `₹${revenue.toLocaleString('en-IN')}`, icon: '💰', color: 'bg-yellow-100', href: '/vendor/dashboard/bookings' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Hey, {profile.agency_name} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Status:{' '}
            <span className={`font-semibold ${profile.status === 'approved' ? 'text-green-600' : 'text-orange-500'}`}>
              {profile.status}
            </span>
          </p>
        </div>
        <Link href="/vendor/dashboard/media/new" id="add-media-btn"
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
          <span>➕</span> Add Media
        </Link>
      </div>

      {/* Not approved warning */}
      {profile.status !== 'approved' && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <span className="text-2xl">⏳</span>
          <div>
            <p className="font-semibold text-orange-700">Awaiting Admin Approval</p>
            <p className="text-sm text-orange-600 mt-0.5">Your vendor account is under review. Once approved, customers will be able to book your media.</p>
          </div>
        </div>
      )}

      {/* Quote needed alert */}
      {pendingPoc.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6">
          <p className="font-semibold text-blue-700">📞 {pendingPoc.length} booking{pendingPoc.length > 1 ? 's' : ''} waiting for your price quote!</p>
          <Link href="/vendor/dashboard/bookings" className="text-sm text-blue-600 underline mt-1 inline-block">View and assign prices →</Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8" id="vendor-stats">
        {stats.map(s => (
          <Link key={s.label} href={s.href} id={`vendor-stat-${s.label.toLowerCase().replace(/\s/g, '-')}`}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${s.color}`}>{s.icon}</div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500 font-medium">{s.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent bookings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">Recent Bookings</h2>
            <Link href="/vendor/dashboard/bookings" className="text-xs text-teal-600 font-semibold">View All →</Link>
          </div>
          {bookings.length === 0
            ? <p className="text-gray-400 text-sm text-center py-6">No bookings yet</p>
            : bookings.slice(0, 5).map((b: any) => (
              <div key={b.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-semibold text-xs text-gray-900">{b.user?.name}</p>
                  <p className="text-xs text-gray-400">{b.media?.title} · {b.booking_reference}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
                    ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : b.status === 'cancelled' ? 'bg-red-100 text-red-500' : 'bg-orange-100 text-orange-700'}`}>
                    {b.status}
                  </span>
                  {(b.vendor_quoted_price ?? b.total_price) &&
                    <p className="text-xs text-teal-700 font-bold mt-0.5">₹{(b.vendor_quoted_price ?? b.total_price)?.toLocaleString('en-IN')}</p>}
                </div>
              </div>
            ))}
        </div>

        {/* Media listings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-bold text-gray-900">My Media</h2>
            <Link href="/vendor/dashboard/media" className="text-xs text-teal-600 font-semibold">View All →</Link>
          </div>
          {media.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-gray-400 text-sm mb-2">No media listed yet</p>
              <Link href="/vendor/dashboard/media/new" className="text-xs text-teal-600 font-semibold underline">+ Add your first media →</Link>
            </div>
          ) : media.slice(0, 4).map((m: any) => (
            <div key={m.id} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
              <div className="w-12 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                <img src={m.images?.[0] ? `${process.env.NEXT_PUBLIC_API_URL}/storage/${m.images[0].image_url}` : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100'}
                  alt={m.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs text-gray-900 truncate">{m.title}</p>
                <p className="text-xs text-gray-400">{m.city} · {m.media_type}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0
                ${m.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {m.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
