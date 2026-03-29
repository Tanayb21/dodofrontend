'use client';
import { useEffect, useState } from 'react';
import { adminGetBanners, adminCreateBanner, adminUpdateBanner, adminDeleteBanner } from '@/services/api';

interface Banner {
  id: number; title: string; subtitle: string;
  image_url: string; mobile_image_url: string; link_url: string; button_text: string;
  bg_color: string; text_color: string; size: string;
  sort_order: number; is_active: boolean;
}

const EMPTY: Omit<Banner, 'id'> = {
  title: '', subtitle: '', image_url: '', mobile_image_url: '', link_url: '',
  button_text: 'Shop Now', bg_color: '#0d9488', text_color: '#ffffff',
  size: 'promo', sort_order: 0, is_active: true,
};

export default function AdminBannersPage() {
  const [banners, setBanners]     = useState<Banner[]>([]);
  const [editing, setEditing]     = useState<Partial<Banner> | null>(null);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const load = async () => {
    setLoading(true);
    try { const r = await adminGetBanners(); setBanners(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) {
        await adminUpdateBanner(editing.id, editing);
      } else {
        await adminCreateBanner(editing);
      }
      setEditing(null);
      load();
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Error saving banner');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this banner?')) return;
    try { await adminDeleteBanner(id); load(); }
    catch (e: any) { alert('Error deleting'); }
  };

  const set = (key: string, val: any) => setEditing(e => e ? { ...e, [key]: val } : null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Homepage Banners</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage hero and promotional banners. Upload separate images for desktop &amp; mobile views.</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY })}
          className="px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
          ➕ Add Banner
        </button>
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">{editing.id ? 'Edit Banner' : 'New Banner'}</h2>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Size Type</label>
                  <select className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                    value={editing.size || 'promo'} onChange={e => set('size', e.target.value)}>
                    <option value="hero">Hero (Full Width Carousel)</option>
                    <option value="promo">Promo (1/3 Card)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Sort Order</label>
                  <input type="number" className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                    value={editing.sort_order ?? 0} onChange={e => set('sort_order', Number(e.target.value))} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
                <input className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                  value={editing.title || ''} onChange={e => set('title', e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subtitle</label>
                <input className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                  value={editing.subtitle || ''} onChange={e => set('subtitle', e.target.value)} />
              </div>

              {/* Desktop Image */}
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <label className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-2">
                  <span>🖥️</span> Desktop Image URL *
                </label>
                <input className="w-full border border-blue-200 rounded-xl px-3 py-2 text-sm bg-white"
                  placeholder="https://images.unsplash.com/..."
                  value={editing.image_url || ''} onChange={e => set('image_url', e.target.value)} />
                {editing.image_url && (
                  <img src={editing.image_url} alt="Desktop Preview" className="mt-2 h-20 rounded-lg object-cover w-full" />
                )}
              </div>

              {/* Mobile Image */}
              <div className="p-3 bg-green-50 rounded-xl border border-green-100">
                <label className="flex items-center gap-2 text-xs font-semibold text-green-700 mb-1">
                  <span>📱</span> Mobile Image URL
                </label>
                <p className="text-xs text-green-600 mb-2">Optional — shown on mobile instead of the desktop image. If empty, desktop image is used.</p>
                <input className="w-full border border-green-200 rounded-xl px-3 py-2 text-sm bg-white"
                  placeholder="https://images.unsplash.com/... (mobile-optimized)"
                  value={editing.mobile_image_url || ''} onChange={e => set('mobile_image_url', e.target.value)} />
                {editing.mobile_image_url && (
                  <img src={editing.mobile_image_url} alt="Mobile Preview" className="mt-2 h-32 w-24 rounded-lg object-cover mx-auto" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Link URL</label>
                  <input className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                    placeholder="/media or https://..."
                    value={editing.link_url || ''} onChange={e => set('link_url', e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Button Text</label>
                  <input className="w-full border rounded-xl px-3 py-2 text-sm bg-gray-50"
                    value={editing.button_text || ''} onChange={e => set('button_text', e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" className="w-10 h-10 border rounded-lg cursor-pointer"
                      value={editing.bg_color || '#0d9488'} onChange={e => set('bg_color', e.target.value)} />
                    <input className="flex-1 border rounded-xl px-3 py-2 text-sm bg-gray-50 font-mono"
                      value={editing.bg_color || '#0d9488'} onChange={e => set('bg_color', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Text Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" className="w-10 h-10 border rounded-lg cursor-pointer"
                      value={editing.text_color || '#ffffff'} onChange={e => set('text_color', e.target.value)} />
                    <input className="flex-1 border rounded-xl px-3 py-2 text-sm bg-gray-50 font-mono"
                      value={editing.text_color || '#ffffff'} onChange={e => set('text_color', e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Active toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <span className="text-sm font-medium text-gray-700">Active</span>
                <button type="button" onClick={() => set('is_active', !editing.is_active)}
                  className={`relative inline-flex w-11 h-6 items-center rounded-full transition-colors
                    ${editing.is_active ? 'bg-teal-600' : 'bg-gray-300'}`}>
                  <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform
                    ${editing.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {/* Preview with Desktop/Mobile toggle */}
              {(editing.image_url || editing.mobile_image_url) && (
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-gray-400">Live Preview:</p>
                    <div className="flex bg-gray-100 rounded-lg p-0.5">
                      <button
                        onClick={() => setPreviewMode('desktop')}
                        className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${previewMode === 'desktop' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
                      >🖥️ Desktop</button>
                      <button
                        onClick={() => setPreviewMode('mobile')}
                        className={`px-2 py-1 text-xs font-medium rounded-md transition-all ${previewMode === 'mobile' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
                      >📱 Mobile</button>
                    </div>
                  </div>
                  {previewMode === 'desktop' ? (
                    <div className="relative rounded-xl overflow-hidden h-32" style={{ backgroundColor: editing.bg_color }}>
                      <img src={editing.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${editing.bg_color}cc 0%, transparent 100%)` }} />
                      <div className="relative z-10 p-4">
                        <p className="font-bold text-sm" style={{ color: editing.text_color }}>{editing.title || 'Title'}</p>
                        <p className="text-xs mt-0.5 opacity-80" style={{ color: editing.text_color }}>{editing.subtitle || 'Subtitle'}</p>
                        <span className="inline-block mt-2 px-2 py-0.5 bg-white/90 text-gray-900 text-xs font-bold rounded">
                          {editing.button_text || 'Button'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-center">
                      <div className="relative rounded-xl overflow-hidden w-40 h-56 border-2 border-gray-200" style={{ backgroundColor: editing.bg_color }}>
                        <img src={editing.mobile_image_url || editing.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-3 z-10">
                          <p className="font-bold text-xs" style={{ color: editing.text_color }}>{editing.title || 'Title'}</p>
                          <p className="text-[10px] mt-0.5 opacity-80" style={{ color: editing.text_color }}>{editing.subtitle || 'Subtitle'}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setEditing(null)}
                className="flex-1 py-2.5 border rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving || !editing.image_url}
                className="flex-1 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 disabled:opacity-60">
                {saving ? 'Saving...' : editing.id ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Banner List */}
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-2">🖼️</p>
          <p className="font-semibold">No banners yet</p>
          <p className="text-sm mt-1">Add a hero or promo banner to enhance the homepage.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Hero banners */}
          {banners.filter(b => b.size === 'hero').length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">🎬 Hero Banners (Carousel)</h3>
              <div className="space-y-2">
                {banners.filter(b => b.size === 'hero').map(b => (
                  <BannerCard key={b.id} banner={b} onEdit={() => setEditing(b)} onDelete={() => handleDelete(b.id)} />
                ))}
              </div>
            </div>
          )}
          {/* Promo banners */}
          {banners.filter(b => b.size === 'promo').length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">📢 Promo Cards</h3>
              <div className="grid md:grid-cols-2 gap-2">
                {banners.filter(b => b.size === 'promo').map(b => (
                  <BannerCard key={b.id} banner={b} onEdit={() => setEditing(b)} onDelete={() => handleDelete(b.id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BannerCard({ banner: b, onEdit, onDelete }: { banner: Banner; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex items-center">
      <div className="relative w-28 h-20 flex-shrink-0" style={{ backgroundColor: b.bg_color }}>
        <img src={b.image_url} alt="" className="w-full h-full object-cover" />
        {!b.is_active && <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><span className="text-xs text-white font-bold">Hidden</span></div>}
      </div>
      <div className="flex-1 px-4 py-2 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-sm text-gray-900 truncate">{b.title || '(No title)'}</p>
          <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${b.size === 'hero' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>
            {b.size}
          </span>
        </div>
        <p className="text-xs text-gray-400 truncate mt-0.5">{b.subtitle || b.link_url || 'No link set'}</p>
        <div className="flex items-center gap-2 mt-1">
          {b.mobile_image_url ? (
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 font-semibold">📱 Mobile image set</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-medium">📱 Uses desktop image</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 px-3">
        <button onClick={onEdit} className="p-1.5 text-teal-600 hover:bg-teal-50 rounded-lg text-xs font-semibold">✏️ Edit</button>
        <button onClick={onDelete} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg text-xs font-semibold">🗑</button>
      </div>
    </div>
  );
}
