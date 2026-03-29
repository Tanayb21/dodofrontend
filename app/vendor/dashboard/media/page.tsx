'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getVendorMedia, deleteMedia } from '@/services/api';

export default function VendorMediaList() {
  const router = useRouter();
  const [media, setMedia]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const r = await getVendorMedia(); setMedia(r.data); }
    catch { router.push('/login'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this media listing? This cannot be undone.')) return;
    try { await deleteMedia(id); load(); }
    catch (e: any) { alert(e?.response?.data?.message || 'Error deleting'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Media</h1>
          <p className="text-sm text-gray-500 mt-0.5">{media.length} listings</p>
        </div>
        <Link href="/vendor/dashboard/media/new" id="add-media-link"
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
          ➕ Add New Media
        </Link>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : media.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-3">📺</p>
          <p className="font-semibold text-gray-700 mb-1">No media listed yet</p>
          <p className="text-gray-400 text-sm mb-4">Add your first advertising space to start receiving bookings.</p>
          <Link href="/vendor/dashboard/media/new"
            className="inline-block px-6 py-2.5 bg-teal-600 text-white rounded-xl font-semibold text-sm hover:bg-teal-700">
            + Add Media
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4" id="vendor-media-grid">
          {media.map((m: any) => {
            const imgUrl = m.images?.[0]
              ? `${process.env.NEXT_PUBLIC_API_URL}/storage/${m.images[0].image_url}`
              : 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=220&fit=crop';

            return (
              <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id={`media-card-${m.id}`}>
                <div className="relative h-36">
                  <img src={imgUrl} alt={m.title} className="w-full h-full object-cover" />
                  <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-0.5 rounded-full
                    ${m.status === 'active' ? 'bg-green-100 text-green-700' : m.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'}`}>
                    {m.status}
                  </span>
                </div>
                <div className="p-4">
                  <p className="font-semibold text-sm text-gray-900 truncate">{m.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{m.media_type} · {m.city}</p>
                  {m.price_on_call
                    ? <p className="text-xs text-orange-500 font-semibold mt-1">📞 Price on Call</p>
                    : <p className="text-sm font-bold text-teal-700 mt-1">₹{m.base_price?.toLocaleString('en-IN')} <span className="text-xs font-normal text-gray-400">/ {m.pricing_type}</span></p>}

                  <div className="flex gap-2 mt-3">
                    <Link href={`/vendor/dashboard/media/${m.id}/edit`} id={`edit-media-${m.id}`}
                      className="flex-1 py-1.5 border border-teal-200 text-teal-600 rounded-lg text-xs font-semibold text-center hover:bg-teal-50 transition-colors">
                      ✏️ Edit
                    </Link>
                    <button id={`delete-media-${m.id}`} onClick={() => handleDelete(m.id)}
                      className="flex-1 py-1.5 border border-red-100 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors">
                      🗑 Delete
                    </button>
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
