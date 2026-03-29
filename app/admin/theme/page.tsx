'use client';
import { useEffect, useState } from 'react';
import { getSettingsGroup, saveSettings } from '@/services/api';

interface ThemeSetting {
  id: number; key: string; label: string; value: string;
  type: string; group: string; is_secret: boolean;
}

const PREVIEW_ELEMENTS = [
  { label: 'Button', key: 'theme_primary' },
  { label: 'Button Hover', key: 'theme_primary_dark' },
  { label: 'Background', key: 'theme_primary_light' },
  { label: 'Accent', key: 'theme_accent' },
];

export default function AdminThemePage() {
  const [settings, setSettings] = useState<ThemeSetting[]>([]);
  const [values, setValues]     = useState<Record<string, string>>({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  useEffect(() => {
    getSettingsGroup('theme')
      .then((r) => {
        const arr: ThemeSetting[] = r.data;
        setSettings(arr);
        const vals: Record<string, string> = {};
        arr.forEach(s => vals[s.key] = s.value || '');
        setValues(vals);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try {
      await saveSettings(values);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      alert(e?.response?.data?.message || 'Error saving');
    } finally { setSaving(false); }
  };

  const set = (key: string, val: string) => setValues(v => ({ ...v, [key]: val }));

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">🎨 Theme Colors</h1>
        <p className="text-sm text-gray-500 mt-0.5">Customize the website color scheme. Changes are applied site-wide instantly after saving.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        {settings.map((s) => (
          <div key={s.key} className="flex items-center gap-4">
            <input
              type="color"
              className="w-12 h-12 border-2 border-gray-200 rounded-xl cursor-pointer shadow-sm hover:shadow transition-shadow"
              value={values[s.key] || '#000000'}
              onChange={e => set(s.key, e.target.value)}
            />
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-900">{s.label}</label>
              <p className="text-xs text-gray-400 mt-0.5">{s.key}</p>
            </div>
            <input
              className="w-28 border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono bg-gray-50 text-center uppercase"
              value={values[s.key] || ''}
              onChange={e => set(s.key, e.target.value)}
              placeholder="#000000"
            />
          </div>
        ))}
      </div>

      {/* Live Preview */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Live Preview</h3>
        <div className="rounded-xl p-6" style={{ backgroundColor: values.theme_bg || '#f9fafb' }}>
          {/* Navbar mock */}
          <div className="flex items-center justify-between px-4 py-3 rounded-xl mb-4" style={{ backgroundColor: '#ffffff', borderBottom: '2px solid ' + (values.theme_primary || '#0d9488') }}>
            <span className="font-extrabold text-lg" style={{ color: values.theme_text || '#111827' }}>DODO<span className="inline-block w-2.5 h-2.5 rounded-full ml-0.5 mb-0.5" style={{ backgroundColor: values.theme_primary || '#0d9488' }}></span></span>
            <div className="flex gap-3">
              <span className="text-xs font-semibold" style={{ color: values.theme_text || '#111827' }}>Browse</span>
              <span className="px-3 py-1 text-xs font-bold text-white rounded-full" style={{ backgroundColor: values.theme_primary || '#0d9488' }}>Login</span>
            </div>
          </div>

          {/* Hero mock */}
          <div className="rounded-xl p-6 mb-4" style={{ background: `linear-gradient(135deg, ${values.theme_primary || '#0d9488'}, ${values.theme_accent || '#06b6d4'})` }}>
            <h2 className="text-white font-extrabold text-lg">India's Smartest Ad Marketplace</h2>
            <p className="text-white/80 text-xs mt-1">Discover premium advertising opportunities</p>
            <div className="flex gap-2 mt-3">
              <span className="bg-white px-3 py-1 rounded-full text-xs font-bold" style={{ color: values.theme_primary || '#0d9488' }}>Browse Media</span>
              <span className="border border-white/50 px-3 py-1 rounded-full text-xs font-bold text-white">List Space</span>
            </div>
          </div>

          {/* Cards mock */}
          <div className="grid grid-cols-3 gap-3">
            {['Billboard', 'LED Screen', 'Airport'].map((label, i) => (
              <div key={i} className="bg-white rounded-xl p-3 shadow-sm border">
                <div className="h-12 rounded-lg mb-2" style={{ backgroundColor: values.theme_primary_light || '#e0f2f1' }}></div>
                <p className="text-xs font-bold" style={{ color: values.theme_text || '#111827' }}>{label}</p>
                <p className="text-xs font-bold mt-1" style={{ color: values.theme_primary || '#0d9488' }}>₹5,000/day</p>
              </div>
            ))}
          </div>

          {/* Button mock */}
          <div className="mt-4 flex gap-3">
            <span className="flex-1 text-center py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: values.theme_primary || '#0d9488' }}>Primary Button</span>
            <span className="flex-1 text-center py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: values.theme_primary_dark || '#0f766e' }}>Hover State</span>
            <span className="flex-1 text-center py-2 rounded-xl text-sm font-bold text-white" style={{ backgroundColor: values.theme_accent || '#06b6d4' }}>Accent</span>
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="mt-6 flex items-center gap-4">
        <button onClick={handleSave} disabled={saving}
          className="px-6 py-2.5 bg-teal-600 text-white rounded-xl font-bold text-sm hover:bg-teal-700 disabled:opacity-60 transition-colors">
          {saving ? '⏳ Saving...' : '💾 Save Theme'}
        </button>
        {saved && <span className="text-green-600 text-sm font-semibold animate-pulse">✅ Saved! Refresh the site to see changes.</span>}
      </div>
    </div>
  );
}
