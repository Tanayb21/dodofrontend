'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/services/api';

const NAV = [
  { label: 'Dashboard',   href: '/admin',              icon: '📊' },
  { label: 'Vendors',     href: '/admin/vendors',      icon: '🏢' },
  { label: 'Bookings',    href: '/admin/bookings',     icon: '📅' },
  { label: 'Media',       href: '/admin/media',        icon: '📺' },
  { label: 'Categories',  href: '/admin/categories',   icon: '🗂️' },
  { label: 'Banners',     href: '/admin/banners',      icon: '🖼️' },
  { label: 'Theme',       href: '/admin/theme',        icon: '🎨' },
  { label: 'Settings',    href: '/admin/settings',     icon: '⚙️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path   = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout().catch(() => {});
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-gray-50 flex-col md:flex-row">
      
      {/* Mobile Top Header */}
      <div className="md:hidden bg-gray-900 text-white flex items-center justify-between px-4 py-3 sticky top-0 z-50">
        <Link href="/admin" className="flex items-center gap-1.5 font-extrabold text-lg tracking-tight">
          <span>DODO</span>
          <span className="w-2 h-2 rounded-full bg-teal-400 inline-block" />
          <span className="text-[10px] font-normal text-gray-400 ml-1">Admin</span>
        </Link>
        <button onClick={() => setSidebarOpen(true)} className="p-1 -mr-1">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`w-56 bg-gray-900 text-white flex flex-col fixed top-0 bottom-0 left-0 z-50 transform transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`} id="admin-sidebar">
        
        {/* Logo / Mobile Close */}
        <div className="px-5 py-5 border-b border-gray-700 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-1.5 font-extrabold text-xl tracking-tight" onClick={() => setSidebarOpen(false)}>
            <span className="text-white">DODO</span>
            <span className="w-3 h-3 rounded-full bg-teal-400 inline-block" />
            <span className="text-xs font-normal text-gray-400 ml-1 mt-0.5">Admin</span>
          </Link>
          <button className="md:hidden text-gray-400 p-1" onClick={() => setSidebarOpen(false)}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1" id="admin-nav">
          {NAV.map(item => {
            const active = item.href === '/admin' ? path === '/admin' : path.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} id={`admin-nav-${item.label.toLowerCase()}`}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                  ${active ? 'bg-teal-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 py-4 border-t border-gray-700 space-y-1">
          <Link href="/" target="_blank"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
            <span>🌐</span> View Site
          </Link>
          <button id="admin-logout" onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-56">
        <div className="px-6 py-6">{children}</div>
      </main>
    </div>
  );
}
