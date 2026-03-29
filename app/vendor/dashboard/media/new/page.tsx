'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createMedia } from '@/services/api';

const MEDIA_TYPES  = ['billboard', 'LED', 'mall', 'airport', 'transit', 'cinema', 'print', 'digital', 'radio', 'tv', 'influencer', 'sports'];
const PRICING_TYPES = ['time', 'unit', 'cpm'];
const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Chandigarh', 'Other'];

export default function AddMedia() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', media_type: 'billboard', city: 'Mumbai',
    location: '', size: '', pricing_type: 'time', base_price: '',
    price_on_call: false,
  });
  const [images, setImages]   = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSaving(true);

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (typeof v === 'boolean') {
        data.append(k, v ? '1' : '0');
      } else {
        data.append(k, String(v));
      }
    });
    images.forEach((img, i) => data.append(`images[${i}]`, img));

    try {
      await createMedia(data);
      router.push('/vendor/dashboard/media');
    } catch (e: any) {
      const errs = e?.response?.data?.errors;
      setError(errs ? Object.values(errs).flat().join('. ') : e?.response?.data?.message || 'Failed to create media');
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Media</h1>
        <p className="text-sm text-gray-500 mt-0.5">List your advertising space to start receiving bookings.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" id="add-media-form">

        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Title *</label>
            <input id="media-title" required type="text" placeholder="e.g. Premium Hoarding — Bandra West"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
              value={form.title} onChange={e => set('title', e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea id="media-description" rows={3} placeholder="Describe your advertising space..."
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50 resize-none"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Media Type *</label>
              <select id="media-type" required className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                value={form.media_type} onChange={e => set('media_type', e.target.value)}>
                {MEDIA_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Size / Dimensions</label>
              <input id="media-size" type="text" placeholder="e.g. 40×20 ft"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                value={form.size} onChange={e => set('size', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
              <select id="media-city" required className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                value={form.city} onChange={e => set('city', e.target.value)}>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Exact Location *</label>
              <input id="media-location" required type="text" placeholder="e.g. Near Bandra Station, SV Road"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Pricing</h2>

          {/* Price on call toggle */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-700">Price on Call</p>
              <p className="text-xs text-gray-400 mt-0.5">Don't show a price — customer requests; you quote individually</p>
            </div>
            <button type="button" id="price-on-call-toggle" onClick={() => set('price_on_call', !form.price_on_call)}
              className={`relative inline-flex w-11 h-6 items-center rounded-full transition-colors
                ${form.price_on_call ? 'bg-teal-600' : 'bg-gray-300'}`}>
              <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform
                ${form.price_on_call ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {!form.price_on_call && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pricing Type *</label>
                <select id="pricing-type" className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                  value={form.pricing_type} onChange={e => set('pricing_type', e.target.value)}>
                  <option value="time">Per Day (Time)</option>
                  <option value="unit">Per Unit</option>
                  <option value="cpm">Per 1000 Impressions (CPM)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Base Price (₹) *</label>
                <input id="base-price" required={!form.price_on_call} type="number" min="0" placeholder="e.g. 5000"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50"
                  value={form.base_price} onChange={e => set('base_price', e.target.value)} />
              </div>
            </div>
          )}
        </div>

        {/* Images */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Photos</h2>
          <label htmlFor="media-images" id="image-upload-label"
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-teal-400 hover:bg-teal-50 transition-colors">
            <svg className="w-8 h-8 text-gray-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm text-gray-400">Click to upload photos</span>
            <span className="text-xs text-gray-300 mt-0.5">JPG, PNG up to 5MB each</span>
          </label>
          <input id="media-images" type="file" multiple accept="image/*" className="hidden" onChange={handleImages} />

          {previews.length > 0 && (
            <div className="flex gap-2 flex-wrap mt-2">
              {previews.map((src, i) => (
                <img key={i} src={src} alt="" className="w-20 h-16 rounded-lg object-cover border border-gray-200" />
              ))}
            </div>
          )}
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">{error}</div>}

        <div className="flex gap-3 pb-6">
          <button type="button" onClick={() => router.back()}
            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button id="submit-media" type="submit" disabled={saving}
            className="flex-1 py-3 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-60">
            {saving ? '⏳ Saving...' : '✅ Add Media Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
