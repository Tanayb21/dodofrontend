'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { csrfCookie, login } from '@/services/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await csrfCookie();
      await login({ email, password });
      router.push('/');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-1 font-extrabold text-3xl tracking-tight">
            <span className="text-gray-900">DODO</span>
            <span className="w-5 h-5 rounded-full bg-teal-600 inline-block mb-1" />
          </Link>
          <p className="text-gray-500 text-sm mt-2">India's advertising marketplace</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8" id="login-card">
          <h1 className="text-xl font-bold text-gray-900 mb-6">Sign in</h1>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
              <input id="login-email" type="email" required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
              <input id="login-password" type="password" required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
            </div>

            {error && <p className="text-red-500 text-xs bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <button id="login-submit" type="submit" disabled={loading}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-5">
            Don't have an account?{' '}
            <Link href="/register" className="text-teal-600 font-semibold">Register</Link>
          </p>

          {/* Quick test logins */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-2 text-center">Quick test login</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Admin', email: 'admin@example.com', pass: 'password' },
                { label: 'Vendor', email: 'vendor@example.com', pass: 'password' },
                { label: 'Customer', email: 'customer@example.com', pass: 'password' },
              ].map(u => (
                <button key={u.label} id={`quick-login-${u.label.toLowerCase()}`}
                  onClick={() => { setEmail(u.email); setPassword(u.pass); }}
                  className="text-xs py-1.5 border border-gray-200 rounded-lg text-gray-600 hover:border-teal-400 hover:text-teal-600 transition-colors">
                  {u.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
