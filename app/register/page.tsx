'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { csrfCookie, register } from '@/services/api';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName]                   = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [password_confirmation, setConfirm] = useState('');
  const [error, setError]                 = useState('');
  const [loading, setLoading]             = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== password_confirmation) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await csrfCookie();
      await register({ 
        name, 
        email, 
        password, 
        password_confirmation 
      });
      router.push('/');
    } catch (e: any) {
      const msg = e?.response?.data?.message || 'Registration failed. Try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-1 font-extrabold text-3xl tracking-tight">
            <span className="text-gray-900">DODO</span>
            <span className="w-5 h-5 rounded-full bg-teal-600 inline-block mb-1" />
          </Link>
          <p className="text-gray-500 text-sm mt-2">Create your account to start advertising</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8" id="register-card">
          <h1 className="text-xl font-bold text-gray-900 mb-6">Create Account</h1>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name</label>
              <input 
                id="register-name" 
                type="text" 
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="John Doe" 
                value={name} 
                onChange={e => setName(e.target.value)} 
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
              <input 
                id="register-email" 
                type="email" 
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="you@example.com" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
              <input 
                id="register-password" 
                type="password" 
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="••••••••" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirm Password</label>
              <input 
                id="register-confirm" 
                type="password" 
                required
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                placeholder="••••••••" 
                value={password_confirmation} 
                onChange={e => setConfirm(e.target.value)} 
              />
            </div>

            {error && <p className="text-red-500 text-xs bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            <button 
              id="register-submit" 
              type="submit" 
              disabled={loading}
              className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 mt-5">
            Already have an account?{' '}
            <Link href="/login" className="text-teal-600 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
