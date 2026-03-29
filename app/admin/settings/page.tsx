'use client';
import { useEffect, useState } from 'react';
import { getSettings, saveSettings } from '@/services/api';

const GROUP_META: Record<string, { icon: string; title: string; description: string }> = {
  general:       { icon: '🌐', title: 'General',        description: 'App name, support contact, GST rate, frontend URL' },
  razorpay:      { icon: '💳', title: 'Razorpay',       description: 'Payment gateway credentials and mode' },
  smtp:          { icon: '📧', title: 'Email / SMTP',   description: 'Outgoing email configuration' },
  branding:      { icon: '🎨', title: 'Branding',       description: 'Colors, logo, and favicon' },
  notifications: { icon: '🔔', title: 'Notifications',  description: 'WhatsApp and SMS configuration' },
};

interface SettingRow {
  id: number; key: string; label: string;
  value: string; type: string; is_secret: boolean; group: string;
}

export default function AdminSettings() {
  const [groups, setGroups]     = useState<Record<string, SettingRow[]>>({});
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [localValues, setLocalValues] = useState<Record<string, string>>({});
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);
  const [error, setError]       = useState('');

  useEffect(() => {
    getSettings().then(r => {
      setGroups(r.data);
      // Flatten all settings into localValues for editing
      const flat: Record<string, string> = {};
      for (const groupSettings of Object.values(r.data) as SettingRow[][]) {
        for (const s of groupSettings) {
          flat[s.key] = s.value ?? '';
        }
      }
      setLocalValues(flat);
    }).finally(() => setLoading(false));
  }, []);

  const handleChange = (key: string, value: string) => {
    setLocalValues(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = async (group: string) => {
    setSaving(true); setSaved(false); setError('');
    const groupSettings = groups[group] || [];
    const payload: Record<string, string> = {};
    for (const s of groupSettings) {
      payload[s.key] = localValues[s.key] ?? '';
    }

    try {
      await saveSettings(payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const groupKeys = Object.keys(groups);

  if (loading) return (
    <div className="flex items-center justify-center h-80">
      <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const currentSettings = groups[activeTab] || [];
  const meta = GROUP_META[activeTab] || { icon: '⚙️', title: activeTab, description: '' };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage all platform configurations without touching code or .env files.</p>
      </div>

      <div className="flex gap-6">
        {/* Tab Sidebar */}
        <div className="w-48 flex-shrink-0 space-y-1" id="settings-tab-sidebar">
          {groupKeys.map(group => {
            const m = GROUP_META[group] || { icon: '⚙️', title: group };
            return (
              <button key={group} onClick={() => setActiveTab(group)} id={`settings-tab-${group}`}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-colors
                  ${activeTab === group ? 'bg-teal-600 text-white' : 'text-gray-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-100'}`}>
                <span className="text-base">{m.icon}</span>
                <span className="capitalize">{m.title || group}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Form */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6" id="settings-form">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <span>{meta.icon}</span> {meta.title}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">{meta.description}</p>
            </div>
            <button id={`save-${activeTab}`} onClick={() => handleSave(activeTab)} disabled={saving}
              className="px-5 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-60 flex items-center gap-2">
              {saving ? '⏳ Saving...' : saved ? '✅ Saved!' : '💾 Save Changes'}
            </button>
          </div>

          {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm mb-4">{error}</div>}
          {saved && <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-700 text-sm mb-4">✅ Settings saved successfully!</div>}

          <div className="space-y-5">
            {currentSettings.map((s: SettingRow) => (
              <div key={s.key} id={`setting-field-${s.key}`}>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {s.label}
                  {s.is_secret && (
                    <span className="ml-2 text-xs font-normal text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded">🔒 secret</span>
                  )}
                </label>
                {s.type === 'boolean' ? (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleChange(s.key, localValues[s.key] === '1' ? '0' : '1')}
                      id={`toggle-${s.key}`}
                      className={`relative inline-flex w-11 h-6 items-center rounded-full transition-colors
                        ${localValues[s.key] === '1' ? 'bg-teal-600' : 'bg-gray-200'}`}>
                      <span className={`inline-block w-4 h-4 bg-white rounded-full shadow transition-transform
                        ${localValues[s.key] === '1' ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="text-sm text-gray-600">{localValues[s.key] === '1' ? 'Enabled' : 'Disabled'}</span>
                  </div>
                ) : s.type === 'textarea' ? (
                  <textarea id={`input-${s.key}`} rows={3}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50 resize-none font-mono"
                    value={localValues[s.key] || ''}
                    onChange={e => handleChange(s.key, e.target.value)} />
                ) : (
                  <div className="relative">
                    <input
                      id={`input-${s.key}`}
                      type={s.type === 'password' ? 'password' : s.type === 'number' ? 'number' : 'text'}
                      className={`w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 bg-gray-50
                        ${s.type === 'password' ? 'font-mono tracking-widest' : ''}`}
                      placeholder={s.is_secret ? '(leave blank to keep current)' : `Enter ${s.label}`}
                      value={localValues[s.key] || ''}
                      onChange={e => handleChange(s.key, e.target.value)}
                    />
                    {s.key === 'brand_color' && (
                      <input type="color" value={localValues[s.key] || '#0d9488'}
                        onChange={e => handleChange(s.key, e.target.value)}
                        className="absolute right-3 top-2 w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                    )}
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1 font-mono">{s.key}</p>
              </div>
            ))}
          </div>

          {/* Bottom save button */}
          <div className="mt-6 pt-5 border-t border-gray-100 flex justify-end">
            <button onClick={() => handleSave(activeTab)} disabled={saving}
              className="px-6 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
