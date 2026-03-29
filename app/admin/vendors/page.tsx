'use client';
import { useEffect, useState } from 'react';
import { adminGetVendors, adminApproveVendor, adminRejectVendor, adminImpersonateVendor } from '@/services/api';

const STATUS_BADGE: Record<string, string> = {
  pending:  'bg-orange-100 text-orange-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-500',
};

export default function AdminVendors() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');

  const load = () => {
    setLoading(true);
    adminGetVendors().then(r => setVendors(r.data)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleApprove = async (id: number) => {
    await adminApproveVendor(id); load();
  };
  const handleReject = async (id: number) => {
    if (!confirm('Reject this vendor?')) return;
    await adminRejectVendor(id); load();
  };
  const handleImpersonate = async (userId: number) => {
    try {
      await adminImpersonateVendor(userId);
      window.location.href = '/vendor/dashboard';
    } catch (e: any) {
      alert(e.response?.data?.message || 'Impersonation failed.');
    }
  };

  const filtered = filter === 'all' ? vendors : vendors.filter(v => v.status === filter);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendors</h1>
          <p className="text-sm text-gray-500 mt-0.5">{vendors.length} registered vendors</p>
        </div>
        <div className="flex gap-2" id="vendor-filter-tabs">
          {['all', 'pending', 'approved', 'rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)} id={`vendor-filter-${f}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors
                ${filter === f ? 'bg-teal-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-teal-400'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="vendors-table">
        {loading ? (
          <div className="p-8 text-center"><div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-center text-gray-400">No vendors found</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Agency</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v: any) => (
                <tr key={v.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors" id={`vendor-row-${v.id}`}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-gray-900">{v.agency_name}</p>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600">{v.user?.name}<br/><span className="text-xs text-gray-400">{v.user?.email}</span></td>
                  <td className="px-5 py-3.5 text-gray-600">{v.phone}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[v.status] || 'bg-gray-100 text-gray-600'}`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      {v.status !== 'approved' && (
                        <button id={`approve-${v.id}`} onClick={() => handleApprove(v.id)}
                          className="px-3 py-1 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors">
                          Approve
                        </button>
                      )}
                      {v.status !== 'rejected' && (
                        <button id={`reject-${v.id}`} onClick={() => handleReject(v.id)}
                          className="px-3 py-1 border border-red-200 text-red-500 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors">
                          Reject
                        </button>
                      )}
                      {v.user_id && (
                        <button id={`impersonate-${v.id}`} onClick={() => handleImpersonate(v.user_id)}
                          className="px-3 py-1 border border-teal-200 text-teal-600 rounded-lg text-xs font-semibold hover:bg-teal-50 transition-colors ml-2" title="Login as this vendor">
                          Login As
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
