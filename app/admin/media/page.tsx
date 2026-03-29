'use client';
import { useEffect, useState } from 'react';
import { getPublicMedia, adminSetMediaStatus } from '@/services/api';

const STATUS_BADGE: Record<string, string> = {
  active:   'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-500',
  pending:  'bg-orange-100 text-orange-700',
};

export default function AdminMedia() {
  const [media, setMedia]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');

  const load = () => {
    setLoading(true);
    getPublicMedia().then(r => setMedia(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id: number, status: string) => {
    await adminSetMediaStatus(id, status);
    load();
  };

  const filtered = filter === 'all' ? media : media.filter(m => m.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media</h1>
          <p className="text-sm text-gray-500 mt-0.5">{media.length} total media listings</p>
        </div>
        <div className="flex gap-2" id="media-filter-tabs">
          {['all', 'active', 'inactive', 'pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)} id={`media-filter-${f}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors
                ${filter === f ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4" id="admin-media-grid">
          {filtered.length === 0 && <p className="col-span-3 text-center text-gray-400 py-10">No media found</p>}
          {filtered.map((m: any) => {
            const rawUrl = m.images?.[0]?.image_url;
            const imgUrl = rawUrl
              ? rawUrl.startsWith('http')
                ? rawUrl
                : `${process.env.NEXT_PUBLIC_API_URL}/storage/${rawUrl}`
              : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=220&fit=crop';

            return (
              <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id={`admin-media-${m.id}`}>
                <div className="relative h-36">
                  <img src={imgUrl} alt={m.title} className="w-full h-full object-cover" />
                  <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[m.status] || 'bg-gray-100 text-gray-600'}`}>
                    {m.status}
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-sm text-gray-900 truncate">{m.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{m.media_type} · {m.city}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Vendor: {m.vendor?.agency_name || '—'}</p>
                  {m.price_on_call
                    ? <p className="text-xs text-orange-500 font-semibold mt-1">📞 Price on Call</p>
                    : <p className="text-sm font-bold text-teal-700 mt-1">₹{m.base_price?.toLocaleString('en-IN')} / {m.pricing_type}</p>}

                  <div className="flex gap-2 mt-3">
                    <button id={`admin-edit-${m.id}`} onClick={() => window.open(`/vendor/dashboard/media/${m.id}/edit`, '_blank')}
                      className="flex-shrink-0 px-3 py-1.5 border border-teal-200 text-teal-600 rounded-lg text-xs font-semibold hover:bg-teal-50 transition-colors">
                      Edit
                    </button>
                    {m.status !== 'active' && (
                      <button id={`activate-${m.id}`} onClick={() => setStatus(m.id, 'active')}
                        className="flex-1 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors">
                        Activate
                      </button>
                    )}
                    {m.status !== 'inactive' && (
                      <button id={`deactivate-${m.id}`} onClick={() => setStatus(m.id, 'inactive')}
                        className="flex-1 py-1.5 border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-50 transition-colors">
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
