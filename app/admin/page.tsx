'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminGetVendors, adminGetBookings, getPublicMedia } from '@/services/api';
import Link from 'next/link';

interface StatCardProps { label: string; value: string | number; icon: string; color: string; href: string; }

function StatCard({ label, value, icon, color, href }: StatCardProps) {
  return (
    <Link href={href} id={`stat-${label.toLowerCase().replace(/\s/g, '-')}`}
      className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow group">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5 font-medium">{label}</p>
      </div>
    </Link>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [vendors, setVendors]   = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [media, setMedia]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([adminGetVendors(), adminGetBookings(), getPublicMedia()])
      .then(([v, b, m]) => { setVendors(v.data); setBookings(b.data); setMedia(m.data); })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, []);

  const pending  = vendors.filter(v => v.status === 'pending');
  const revenue  = bookings.filter(b => b.status === 'confirmed')
    .reduce((s: number, b: any) => s + (b.vendor_quoted_price ?? b.total_price ?? 0), 0);

  const stats = [
    { label: 'Total Vendors',    value: vendors.length,                    icon: '🏢', color: 'bg-purple-100',  href: '/admin/vendors'  },
    { label: 'Pending Approval', value: pending.length,                    icon: '⏳', color: 'bg-orange-100',  href: '/admin/vendors'  },
    { label: 'Total Bookings',   value: bookings.length,                   icon: '📅', color: 'bg-blue-100',    href: '/admin/bookings' },
    { label: 'Confirmed',        value: bookings.filter(b => b.status === 'confirmed').length, icon: '✅', color: 'bg-green-100', href: '/admin/bookings' },
    { label: 'Active Media',     value: media.length,                      icon: '📺', color: 'bg-teal-100',    href: '/admin/media'    },
    { label: 'Total Revenue',    value: `₹${revenue.toLocaleString('en-IN')}`, icon: '💰', color: 'bg-yellow-100', href: '/admin/bookings' },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Welcome back — here's what's happening on DODO Digital.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8" id="admin-stats">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Pending Vendors */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5" id="pending-vendors-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Pending Vendor Approvals</h2>
            <Link href="/admin/vendors" className="text-xs text-teal-600 font-semibold">View All →</Link>
          </div>
          {pending.length === 0
            ? <p className="text-gray-400 text-sm text-center py-6">No pending approvals 🎉</p>
            : pending.slice(0, 5).map((v: any) => (
              <div key={v.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-semibold text-sm text-gray-900">{v.agency_name}</p>
                  <p className="text-xs text-gray-400">{v.user?.email}</p>
                </div>
                <Link href="/admin/vendors"
                  className="text-xs px-3 py-1 bg-orange-100 text-orange-700 rounded-full font-semibold">Review</Link>
              </div>
            ))}
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5" id="recent-bookings-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Bookings</h2>
            <Link href="/admin/bookings" className="text-xs text-teal-600 font-semibold">View All →</Link>
          </div>
          {bookings.length === 0
            ? <p className="text-gray-400 text-sm text-center py-6">No bookings yet</p>
            : bookings.slice(0, 5).map((b: any) => (
              <div key={b.id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-semibold text-sm text-gray-900 truncate max-w-36">{b.media?.title || '—'}</p>
                  <p className="text-xs text-gray-400">{b.user?.name} · {b.booking_reference}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                  ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                    b.status === 'cancelled' ? 'bg-red-100 text-red-500' : 'bg-orange-100 text-orange-700'}`}>
                  {b.status}
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
