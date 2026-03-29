'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { getUser } from '@/services/api';
import { getCartCount } from '@/app/cart/page';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    getUser()
      .then((res) => { setUser(res.data); })
      .catch(() => { setUser(null); });

    setCartCount(getCartCount());
    const onCartUpdate = () => setCartCount(getCartCount());
    window.addEventListener('cart-updated', onCartUpdate);
    return () => window.removeEventListener('cart-updated', onCartUpdate);
  }, []);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14 md:h-16">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-1 font-extrabold text-2xl tracking-tight" id="navbar-logo">
          <span className="text-gray-900">DODO</span>
          <span className="w-4 h-4 rounded-full bg-teal-600 inline-block mb-1" />
        </Link>

        {/* Desktop search */}
        <div className="hidden md:flex flex-1 mx-8">
          <div className="relative w-full max-w-xl">
            <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input
              id="navbar-search"
              className="w-full pl-9 pr-4 py-2 rounded-full border border-gray-200 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
              placeholder="Search advertising solutions"
            />
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-4" id="navbar-desktop">
          <Link href="/media"               className="text-sm text-gray-600 hover:text-teal-600 font-medium transition-colors">Browse</Link>
          <Link href="/bookings"            className="text-sm text-gray-600 hover:text-teal-600 font-medium transition-colors">My Bookings</Link>
          {/* Cart icon with badge */}
          <Link href="/cart" id="navbar-cart" className="relative p-2 rounded-xl hover:bg-gray-50 transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-teal-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>
          {user?.vendor_id && <Link href="/vendor/dashboard"    className="text-sm text-gray-600 hover:text-teal-600 font-medium transition-colors">Vendor</Link>}
          {!user?.vendor_id && <Link href="/vendor/register"     className="text-sm text-gray-600 hover:text-teal-600 font-medium transition-colors">List Space</Link>}
          {user?.role === 'admin' && <Link href="/admin"     className="text-sm text-gray-600 hover:text-teal-600 font-medium transition-colors">Admin</Link>}
          
          {user ? (
            <Link href="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-sm font-semibold hover:border-teal-500 transition-colors" id="navbar-profile">
              <span className="w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">{user.name[0].toUpperCase()}</span>
              Profile
            </Link>
          ) : (
            <Link href="/login" className="px-4 py-1.5 rounded-full bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition-colors" id="navbar-login">Login</Link>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button id="navbar-hamburger" className="md:hidden p-2 rounded-lg" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile search + menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-3" id="navbar-mobile-menu">
          <div className="relative">
            <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input className="w-full pl-9 pr-4 py-2 rounded-full border border-gray-200 text-sm bg-gray-50 focus:outline-none" placeholder="Search advertising solutions" />
          </div>
          <Link href="/media"              className="text-sm py-2 font-medium border-b border-gray-50 text-gray-700">Browse Media</Link>
          <Link href="/bookings"           className="text-sm py-2 font-medium border-b border-gray-50 text-gray-700">My Bookings</Link>
          <Link href="/cart" className="text-sm py-2 font-medium border-b border-gray-50 text-gray-700 flex items-center gap-2">
            Cart
            {cartCount > 0 && <span className="w-5 h-5 bg-teal-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>}
          </Link>
          {user?.vendor_id && <Link href="/vendor/dashboard"   className="text-sm py-2 font-medium border-b border-gray-50 text-gray-700">Vendor Dashboard</Link>}
          {user ? (
            <Link href="/profile" className="block w-full text-center py-2.5 rounded-full border border-gray-200 text-sm font-semibold">My Profile</Link>
          ) : (
            <Link href="/login" className="block w-full text-center py-2.5 rounded-full bg-teal-600 text-white text-sm font-semibold">Login</Link>
          )}
        </div>
      )}
    </header>
  );
}
