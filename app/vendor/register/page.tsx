'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { csrfCookie, register, registerVendor } from '@/services/api';

export default function VendorRegister() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1); // Step 1: user account, Step 2: vendor profile
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // Step 1
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');

  // Step 2
  const [agency, setAgency] = useState('');
  const [phone, setPhone]   = useState('');

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      await csrfCookie();
      await register({ name, email, password, password_confirmation: confirm });
      setStep(2);
    } catch (e: any) {
      const errs = e?.response?.data?.errors;
      setError(errs ? Object.values(errs).flat().join('. ') : e?.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await registerVendor({ agency_name: agency, phone });
      router.push('/vendor/dashboard');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to register vendor profile');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-1 font-extrabold text-3xl tracking-tight">
            <span className="text-gray-900">DODO</span>
            <span className="w-5 h-5 rounded-full bg-teal-600 inline-block mb-1" />
          </Link>
          <p className="text-gray-500 text-sm mt-2">Sell advertising space on DODO Digital</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-6" id="vendor-steps">
          <div className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-teal-500' : 'bg-gray-200'}`} />
          <div className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-teal-500' : 'bg-gray-200'}`} />
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8" id="vendor-register-card">
          {step === 1 ? (
            <>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Create Account</h1>
              <p className="text-sm text-gray-500 mb-6">Step 1 of 2 — Your basic details</p>

              <form onSubmit={handleStep1} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name</label>
                  <input id="reg-name" type="text" required placeholder="Your name"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
                  <input id="reg-email" type="email" required placeholder="you@company.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
                  <input id="reg-password" type="password" required placeholder="Min 8 characters"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Confirm Password</label>
                  <input id="reg-confirm" type="password" required placeholder="Repeat password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={confirm} onChange={e => setConfirm(e.target.value)} />
                </div>
                {error && <p className="text-red-500 text-xs bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                <button id="step1-submit" type="submit" disabled={loading}
                  className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 disabled:opacity-60 transition-colors">
                  {loading ? 'Creating account...' : 'Continue →'}
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Vendor Profile</h1>
              <p className="text-sm text-gray-500 mb-6">Step 2 of 2 — Your agency details</p>

              <form onSubmit={handleStep2} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Agency / Company Name *</label>
                  <input id="vendor-agency" type="text" required placeholder="e.g. OutdoorAds Pvt Ltd"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={agency} onChange={e => setAgency(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone Number *</label>
                  <input id="vendor-phone" type="tel" required placeholder="+91 98765 43210"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-gray-50 focus:outline-none focus:border-teal-500"
                    value={phone} onChange={e => setPhone(e.target.value)} />
                </div>

                <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-600">
                  ℹ️ After registration, an admin will review and approve your account before customers can see your listings.
                </div>

                {error && <p className="text-red-500 text-xs bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                <button id="step2-submit" type="submit" disabled={loading}
                  className="w-full py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 disabled:opacity-60 transition-colors">
                  {loading ? 'Submitting...' : '🎉 Register as Vendor'}
                </button>
              </form>
            </>
          )}

          <p className="text-center text-xs text-gray-500 mt-5">
            Already have an account?{' '}
            <Link href="/login" className="text-teal-600 font-semibold">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
