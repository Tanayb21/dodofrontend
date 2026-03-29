'use client';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MobileBottomNav from '@/components/MobileBottomNav';
import MediaCard from '@/components/MediaCard';
import { getPublicMedia } from '@/services/api';

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata'];
const TYPES  = ['billboard', 'LED', 'mall', 'airport', 'transit', 'print', 'digital'];

export default function MediaListingPage() {
  const params = useSearchParams();
  const [media, setMedia]       = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [city, setCity]         = useState(params.get('city') || '');
  const [type, setType]         = useState(params.get('type') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await getPublicMedia({ city: city || undefined, type: type || undefined, min_price: minPrice || undefined, max_price: maxPrice || undefined });
      setMedia(res.data);
    } catch { setMedia([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMedia(); }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Browse Advertising Media</h1>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm border border-gray-100 flex flex-wrap gap-3 items-end" id="media-filters">
          <div className="flex-1 min-w-32">
            <label className="block text-xs text-gray-500 mb-1 font-medium">City</label>
            <select id="filter-city" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              value={city} onChange={e => setCity(e.target.value)}>
              <option value="">All Cities</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-32">
            <label className="block text-xs text-gray-500 mb-1 font-medium">Media Type</label>
            <select id="filter-type" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              value={type} onChange={e => setType(e.target.value)}>
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-24">
            <label className="block text-xs text-gray-500 mb-1 font-medium">Min Price (₹)</label>
            <input id="filter-min-price" type="number" placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              value={minPrice} onChange={e => setMinPrice(e.target.value)} />
          </div>
          <div className="flex-1 min-w-24">
            <label className="block text-xs text-gray-500 mb-1 font-medium">Max Price (₹)</label>
            <input id="filter-max-price" type="number" placeholder="Any" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
          </div>
          <button id="filter-apply" onClick={fetchMedia}
            className="px-5 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
            Apply
          </button>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : media.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-semibold">No media found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="media-grid">
            {media.map((m: any) => <MediaCard key={m.id} {...m} />)}
          </div>
        )}
      </div>

      <MobileBottomNav />
    </div>
  );
}
