'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getUser, logout } from '@/services/api';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUser()
      .then((res) => {
        setUser(res.data);
      })
      .catch(() => {
        router.push('/login');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-teal-600 to-cyan-500 px-8 py-10 text-white">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl font-bold backdrop-blur-sm">
                {user.name?.[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{user.name}</h1>
                <p className="text-teal-100 opacity-90">{user.email}</p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Account Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Full Name</label>
                    <p className="text-gray-900 font-medium">{user.name}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Email Address</label>
                    <p className="text-gray-900 font-medium">{user.email}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Member Since</label>
                    <p className="text-gray-900 font-medium">{new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Links</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => router.push('/bookings')}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors text-left"
                  >
                    <div>
                      <p className="font-bold text-gray-900 text-sm">My Bookings</p>
                      <p className="text-xs text-gray-500">View and manage your media bookings</p>
                    </div>
                    <span className="text-gray-400">→</span>
                  </button>
                  {user.role === 'admin' && (
                    <button
                      onClick={() => router.push('/admin')}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-teal-50 border border-teal-100 hover:bg-teal-100 transition-colors text-left"
                    >
                      <div>
                        <p className="font-bold text-teal-900 text-sm">Admin Panel</p>
                        <p className="text-xs text-teal-600">Access administrative tools</p>
                      </div>
                      <span className="text-teal-400">→</span>
                    </button>
                  )}
                  {user.vendor_id && (
                    <button
                      onClick={() => router.push('/vendor/dashboard')}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-cyan-50 border border-cyan-100 hover:bg-cyan-100 transition-colors text-left"
                    >
                      <div>
                        <p className="font-bold text-cyan-900 text-sm">Vendor Dashboard</p>
                        <p className="text-xs text-cyan-600">Manage your listings and quotes</p>
                      </div>
                      <span className="text-cyan-400">→</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-100 flex justify-between items-center">
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 rounded-xl border border-red-200 text-red-600 font-bold text-sm hover:bg-red-50 transition-colors"
              >
                Sign Out
              </button>
              <p className="text-xs text-gray-400">DODO Digital Advertising Marketplace</p>
            </div>
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
