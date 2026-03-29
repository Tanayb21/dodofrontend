'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MediaCard from '@/components/MediaCard';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getPublicCategories, getPublicMedia, getPublicBanners } from '@/services/api';

interface Category {
  id: number; name: string; subtitle: string;
  image_url: string; media_type_filter: string;
}
interface CategoryGroup {
  id: number; name: string; slug: string; categories: Category[];
}
interface Banner {
  id: number; title: string; subtitle: string;
  image_url: string; mobile_image_url: string; link_url: string; button_text: string;
  bg_color: string; text_color: string; size: string;
}

/* ─── Desktop Hero Carousel ─────────────────────────────────────────── */
function HeroBannerDesktop({ banners }: { banners: Banner[] }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => setIdx(i => (i + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const b = banners[idx];

  return (
    <section className="relative overflow-hidden hidden md:block" id="hero-banner-desktop">
      <Link href={b.link_url || '/media'} className="block">
        <div
          className="relative h-72 flex items-center"
          style={{ backgroundColor: b.bg_color }}
        >
          <img
            src={b.image_url}
            alt={b.title || ''}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
          <div className="relative z-10 max-w-5xl mx-auto w-full px-8">
            <h2 className="text-3xl font-extrabold leading-tight mb-1 drop-shadow-md" style={{ color: b.text_color }}>
              {b.title}
            </h2>
            {b.subtitle && (
              <p className="text-base opacity-90 mb-3 max-w-lg drop-shadow" style={{ color: b.text_color }}>
                {b.subtitle}
              </p>
            )}
            {b.button_text && (
              <span className="inline-block px-5 py-2 bg-white text-gray-900 font-bold text-sm rounded-full shadow hover:shadow-md transition-shadow">
                {b.button_text}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-white w-5' : 'bg-white/50'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ─── Mobile Banner Grid (like reference: 1 big left + 4 small right) ── */
function MobileBannerGrid({ heroBanners, promoBanners }: { heroBanners: Banner[]; promoBanners: Banner[] }) {
  const allBanners = [...heroBanners, ...promoBanners];
  if (allBanners.length === 0) return null;

  // First banner = large card on left, next 4 = small 2x2 grid on right
  const mainBanner = allBanners[0];
  const gridBanners = allBanners.slice(1, 5);

  return (
    <section className="md:hidden px-3 pt-3" id="mobile-banner-grid">
      <div className="flex gap-2 h-[260px]">
        {/* Left: Main large banner */}
        <Link
          href={mainBanner.link_url || '/media'}
          className="relative rounded-2xl overflow-hidden group flex-shrink-0"
          style={{ backgroundColor: mainBanner.bg_color, width: '42%' }}
        >
          <img
            src={mainBanner.mobile_image_url || mainBanner.image_url}
            alt={mainBanner.title || ''}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
            <h3 className="font-extrabold text-[15px] leading-tight" style={{ color: mainBanner.text_color || '#fff' }}>
              {mainBanner.title}
            </h3>
            {mainBanner.subtitle && (
              <p className="text-[10px] mt-0.5 opacity-80 line-clamp-2" style={{ color: mainBanner.text_color || '#fff' }}>
                {mainBanner.subtitle}
              </p>
            )}
          </div>
          {mainBanner.button_text && (
            <span className="absolute top-2 left-2 px-2 py-1 bg-white/95 text-gray-900 text-[10px] font-bold rounded-lg shadow-sm z-10">
              {mainBanner.button_text}
            </span>
          )}
        </Link>

        {/* Right: 2x2 grid of smaller cards */}
        <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-2">
          {gridBanners.map((b, i) => (
            <Link
              key={b.id}
              href={b.link_url || '/media'}
              className={`relative rounded-2xl overflow-hidden group ${
                gridBanners.length === 1 ? 'col-span-2 row-span-2' :
                gridBanners.length === 2 ? 'col-span-1 row-span-2' :
                gridBanners.length === 3 && i === 2 ? 'col-span-2' : ''
              }`}
              style={{ backgroundColor: b.bg_color }}
            >
              <img
                src={b.mobile_image_url || b.image_url}
                alt={b.title || ''}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2 z-10">
                <p className="font-bold text-[11px] leading-tight" style={{ color: b.text_color || '#fff' }}>{b.title}</p>
                {b.subtitle && (
                  <p className="text-[9px] mt-0.5 opacity-80 truncate" style={{ color: b.text_color || '#fff' }}>{b.subtitle}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Desktop Promo banner cards (row of 3) ───────────────────────── */
function PromoBannersDesktop({ banners }: { banners: Banner[] }) {
  if (banners.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto hidden md:block mt-6 mb-2">
      <div className="grid grid-cols-3 gap-4" id="promo-banners">
        {banners.map((b) => (
          <Link key={b.id} href={b.link_url || '#'} id={`promo-${b.id}`}
            className="group relative rounded-2xl overflow-hidden h-44 shadow-sm hover:shadow-md transition-shadow">
            <img src={b.image_url} alt={b.title || ''} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${b.bg_color}cc 0%, transparent 100%)` }} />
            <div className="relative z-10 p-4 flex flex-col justify-between h-full">
              <div>
                <h3 className="font-bold text-lg leading-tight" style={{ color: b.text_color }}>{b.title}</h3>
                {b.subtitle && <p className="text-xs mt-1 opacity-90" style={{ color: b.text_color }}>{b.subtitle}</p>}
              </div>
              {b.button_text && (
                <span className="self-start mt-2 inline-block px-3 py-1 bg-white/90 text-gray-900 text-xs font-bold rounded-lg shadow-sm">
                  {b.button_text}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ─── Category Row ──────────────────────────────────────────────────── */
function CategoryRow({ group }: { group: CategoryGroup }) {
  return (
    <section className="mb-8" id={`group-${group.slug}`}>
      <div className="flex items-center justify-between mb-3 px-4 md:px-0">
        <h2 className="text-base font-bold text-gray-900">{group.name}</h2>
        <Link href={`/media?group=${group.slug}`}
          className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors">
          See All ›
        </Link>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 px-4 md:px-0 scrollbar-hide">
        {group.categories.map(cat => (
          <Link key={cat.id} href={`/media?type=${cat.media_type_filter || cat.name}`}
            id={`category-${cat.id}`}
            className="flex-shrink-0 w-36 md:w-44 group cursor-pointer">
            <div className="relative h-28 md:h-36 rounded-2xl overflow-hidden bg-gray-200 shadow-sm">
              <img
                src={cat.image_url || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=280&fit=crop&q=80'}
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-2.5">
                <p className="text-white font-bold text-sm leading-tight">{cat.name}</p>
                {cat.subtitle && (
                  <p className="text-white/70 text-xs mt-0.5 leading-tight truncate">{cat.subtitle}</p>
                )}
              </div>
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-3 h-3 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ─── Home Page ──────────────────────────────────────────────────────── */
export default function HomePage() {
  const [groups, setGroups]       = useState<CategoryGroup[]>([]);
  const [featured, setFeatured]   = useState<any[]>([]);
  const [heroBanners, setHero]    = useState<Banner[]>([]);
  const [promoBanners, setPromo]  = useState<Banner[]>([]);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    getPublicCategories()
      .then(r => setGroups(r.data))
      .finally(() => setLoadingCats(false));

    getPublicMedia({ limit: 6 })
      .then(r => setFeatured(r.data?.data || r.data || []))
      .catch(() => {});

    getPublicBanners()
      .then(r => {
        const all: Banner[] = r.data;
        setHero(all.filter(b => b.size === 'hero'));
        setPromo(all.filter(b => b.size === 'promo'));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white pb-20 md:pb-0">
      <Navbar />

      {/* ── Desktop: Hero Banner Carousel ─────────────────────────── */}
      <HeroBannerDesktop banners={heroBanners} />

      {/* ── Desktop: Promo Banners Row ────────────────────────────── */}
      <PromoBannersDesktop banners={promoBanners} />

      {/* ── Mobile: Grid Layout (1 big + 4 small) ────────────────── */}
      <MobileBannerGrid heroBanners={heroBanners} promoBanners={promoBanners} />

      {/* ── Search (mobile) ──────────────────────────────────────── */}
      <div className="px-4 mt-4 mb-6 md:hidden">
        <Link href="/media"
          className="flex items-center gap-2 bg-white rounded-2xl shadow px-4 py-3 border border-gray-100">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-sm text-gray-400">Search advertising solutions…</span>
        </Link>
      </div>

      {/* ── Category Rows ─────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto mt-6">
        {loadingCats ? (
          <div className="space-y-8 px-4">
            {[1, 2, 3].map(i => (
              <div key={i}>
                <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mb-3" />
                <div className="flex gap-3">
                  {[1,2,3,4].map(j => <div key={j} className="flex-shrink-0 w-36 h-28 bg-gray-200 rounded-2xl animate-pulse" />)}
                </div>
              </div>
            ))}
          </div>
        ) : groups.length === 0 ? (
          <p className="text-center py-10 text-gray-400 text-sm">No categories configured yet.</p>
        ) : (
          groups.map(group => <CategoryRow key={group.id} group={group} />)
        )}
      </div>

      {/* ── Featured Listings ─────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="max-w-5xl mx-auto mt-4 mb-8 px-4 md:px-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-900">⭐ Featured Listings</h2>
            <Link href="/media" className="text-xs font-semibold text-teal-600">See All ›</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4" id="featured-listings">
            {featured.slice(0, 6).map((m: any) => <MediaCard key={m.id} {...m} />)}
          </div>
        </section>
      )}

      {/* ── Vendor CTA ─────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 md:px-0 mb-8">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-6 md:p-8 flex items-center justify-between gap-4" id="vendor-cta">
          <div>
            <h2 className="text-white font-bold text-lg md:text-xl">Have advertising space?</h2>
            <p className="text-gray-400 text-sm mt-1">List your billboard, digital screen, or any media on DODO Digital and reach thousands of brands across India.</p>
          </div>
          <Link href="/vendor/register" id="vendor-register-cta"
            className="flex-shrink-0 px-5 py-2.5 bg-teal-500 text-white font-bold rounded-xl text-sm hover:bg-teal-400 transition-colors">
            Become a Vendor →
          </Link>
        </div>
      </section>

      <MobileBottomNav />
    </div>
  );
}
