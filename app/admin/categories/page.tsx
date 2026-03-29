'use client';
import { useEffect, useState } from 'react';
import {
  adminGetCategories, adminCreateGroup, adminUpdateGroup, adminDeleteGroup,
  adminCreateCategory, adminUpdateCategory, adminDeleteCategory,
} from '@/services/api';

interface Category {
  id: number; name: string; subtitle: string; image_url: string;
  media_type_filter: string; is_active: boolean; sort_order: number;
}
interface Group {
  id: number; name: string; slug: string; is_active: boolean;
  sort_order: number; categories: Category[];
}

const BLANK_CAT = { name: '', subtitle: '', image_url: '', media_type_filter: '', sort_order: 0, is_active: true };

export default function AdminCategories() {
  const [groups, setGroups]       = useState<Group[]>([]);
  const [loading, setLoading]     = useState(true);
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null);

  // Group form
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [editingGroup, setEditingGroup]   = useState<Group | null>(null);
  const [groupName, setGroupName]         = useState('');
  const [groupOrder, setGroupOrder]       = useState(0);

  // Category form
  const [editingCat, setEditingCat]       = useState<Category | null>(null);
  const [addingToGroup, setAddingToGroup] = useState<number | null>(null);
  const [catForm, setCatForm]             = useState({ ...BLANK_CAT, category_group_id: 0 });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const r = await adminGetCategories(); setGroups(r.data); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  // ── Group actions ──────────────────────────────────
  const saveGroup = async () => {
    setSaving(true);
    try {
      if (editingGroup) {
        await adminUpdateGroup(editingGroup.id, { name: groupName, sort_order: groupOrder });
      } else {
        await adminCreateGroup({ name: groupName, sort_order: groupOrder });
      }
      setShowGroupForm(false); setEditingGroup(null); setGroupName(''); setGroupOrder(0);
      await load();
    } finally { setSaving(false); }
  };

  const deleteGroup = async (id: number) => {
    if (!confirm('Delete this group and ALL its categories?')) return;
    await adminDeleteGroup(id); load();
  };

  const toggleGroupActive = async (g: Group) => {
    await adminUpdateGroup(g.id, { is_active: !g.is_active }); load();
  };

  // ── Category actions ───────────────────────────────
  const saveCat = async () => {
    setSaving(true);
    try {
      if (editingCat) {
        await adminUpdateCategory(editingCat.id, catForm);
      } else {
        await adminCreateCategory({ ...catForm });
      }
      setEditingCat(null); setAddingToGroup(null); setCatForm({ ...BLANK_CAT, category_group_id: 0 });
      await load();
    } catch (e: any) { alert(e?.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const deleteCat = async (id: number) => {
    if (!confirm('Delete this category?')) return;
    await adminDeleteCategory(id); load();
  };

  const toggleCatActive = async (cat: Category) => {
    await adminUpdateCategory(cat.id, { is_active: !cat.is_active }); load();
  };

  const startEditGroup = (g: Group) => {
    setEditingGroup(g); setGroupName(g.name); setGroupOrder(g.sort_order);
    setShowGroupForm(true);
  };

  const startAddCat = (groupId: number) => {
    setCatForm({ ...BLANK_CAT, category_group_id: groupId });
    setEditingCat(null); setAddingToGroup(groupId);
  };

  const startEditCat = (cat: Category, groupId: number) => {
    setCatForm({
      name: cat.name, subtitle: cat.subtitle || '', image_url: cat.image_url || '',
      media_type_filter: cat.media_type_filter || '', sort_order: cat.sort_order,
      is_active: cat.is_active, category_group_id: groupId,
    });
    setEditingCat(cat); setAddingToGroup(groupId);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Category Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage homepage category sections and their items</p>
        </div>
        <button id="add-group-btn" onClick={() => { setShowGroupForm(true); setEditingGroup(null); setGroupName(''); setGroupOrder(groups.length + 1); }}
          className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors">
          ➕ Add Section
        </button>
      </div>

      {/* Add / Edit Group form */}
      {showGroupForm && (
        <div className="bg-white rounded-2xl border border-teal-200 shadow-sm p-5 mb-5" id="group-form">
          <h2 className="font-bold text-gray-900 mb-4">{editingGroup ? 'Edit Section' : 'New Section'}</h2>
          <div className="flex gap-3">
            <input id="group-name-input" type="text" placeholder="Section name (e.g. Brand Awareness)"
              value={groupName} onChange={e => setGroupName(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 bg-gray-50" />
            <input type="number" placeholder="Sort order" value={groupOrder} onChange={e => setGroupOrder(Number(e.target.value))}
              className="w-28 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-500 bg-gray-50" />
            <button id="save-group-btn" onClick={saveGroup} disabled={saving || !groupName}
              className="px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 disabled:opacity-60">
              {saving ? '...' : editingGroup ? 'Save' : 'Create'}
            </button>
            <button onClick={() => { setShowGroupForm(false); setEditingGroup(null); }}
              className="px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50">
              Cancel
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : groups.length === 0 ? (
        <p className="text-center text-gray-400 py-16">No categories yet. Add a section above.</p>
      ) : (
        <div className="space-y-4" id="categories-list">
          {groups.map(group => (
            <div key={group.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${!group.is_active ? 'opacity-60' : 'border-gray-100'}`} id={`group-${group.id}`}>
              {/* Group header */}
              <div className="flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <button onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)}
                    className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600">
                    {expandedGroup === group.id ? '▼' : '▶'}
                  </button>
                  <div>
                    <p className="font-bold text-gray-900">{group.name}</p>
                    <p className="text-xs text-gray-400">{group.categories.length} categories · order {group.sort_order}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button id={`toggle-group-${group.id}`} onClick={() => toggleGroupActive(group)}
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors
                      ${group.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                    {group.is_active ? 'Active' : 'Hidden'}
                  </button>
                  <button id={`edit-group-${group.id}`} onClick={() => startEditGroup(group)}
                    className="text-xs px-3 py-1 border border-teal-200 text-teal-600 rounded-lg hover:bg-teal-50 transition-colors">
                    ✏️ Edit
                  </button>
                  <button id={`add-cat-${group.id}`} onClick={() => { startAddCat(group.id); setExpandedGroup(group.id); }}
                    className="text-xs px-3 py-1 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">
                    + Category
                  </button>
                  <button id={`delete-group-${group.id}`} onClick={() => deleteGroup(group.id)}
                    className="text-xs px-3 py-1 border border-red-100 text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                    🗑
                  </button>
                </div>
              </div>

              {/* Categories */}
              {(expandedGroup === group.id) && (
                <div className="p-4">
                  {/* Add / Edit Category Form */}
                  {addingToGroup === group.id && (
                    <div className="bg-teal-50 rounded-xl border border-teal-100 p-4 mb-4" id={`cat-form-${group.id}`}>
                      <h3 className="font-semibold text-sm text-gray-800 mb-3">{editingCat ? 'Edit Category' : 'Add Category'}</h3>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium text-gray-600">Name *</label>
                          <input id="cat-name" type="text" placeholder="e.g. OOH"
                            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-teal-500"
                            value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-600">Subtitle</label>
                          <input id="cat-subtitle" type="text" placeholder="e.g. Billboards & Hoardings"
                            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-teal-500"
                            value={catForm.subtitle} onChange={e => setCatForm(f => ({ ...f, subtitle: e.target.value }))} />
                        </div>
                        <div className="col-span-2">
                          <label className="text-xs font-medium text-gray-600">Image URL (Unsplash, CDN, etc.)</label>
                          <input id="cat-image" type="text" placeholder="https://images.unsplash.com/..."
                            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-teal-500 font-mono"
                            value={catForm.image_url} onChange={e => setCatForm(f => ({ ...f, image_url: e.target.value }))} />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-600">Media Type Filter</label>
                          <input id="cat-filter" type="text" placeholder="e.g. billboard, mall, airport"
                            className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-teal-500"
                            value={catForm.media_type_filter} onChange={e => setCatForm(f => ({ ...f, media_type_filter: e.target.value }))} />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-600">Sort Order</label>
                          <input type="number" className="w-full mt-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-teal-500"
                            value={catForm.sort_order} onChange={e => setCatForm(f => ({ ...f, sort_order: Number(e.target.value) }))} />
                        </div>
                      </div>
                      {/* Image preview */}
                      {catForm.image_url && (
                        <div className="mt-3 flex items-center gap-3">
                          <img src={catForm.image_url} alt="preview" className="w-24 h-16 rounded-lg object-cover" />
                          <span className="text-xs text-gray-400">Image preview</span>
                        </div>
                      )}
                      <div className="flex gap-2 mt-3">
                        <button id="save-cat-btn" onClick={saveCat} disabled={saving || !catForm.name}
                          className="px-4 py-1.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 disabled:opacity-60">
                          {saving ? '...' : editingCat ? 'Save' : 'Add Category'}
                        </button>
                        <button onClick={() => { setAddingToGroup(null); setEditingCat(null); setCatForm({ ...BLANK_CAT, category_group_id: 0 }); }}
                          className="px-4 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50">
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Categories grid */}
                  {group.categories.length === 0 && addingToGroup !== group.id && (
                    <p className="text-xs text-gray-400 text-center py-4">No categories yet. Click "+ Category" above.</p>
                  )}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {group.categories.map(cat => (
                      <div key={cat.id} className={`rounded-xl border overflow-hidden ${!cat.is_active ? 'opacity-50' : 'border-gray-100'}`} id={`cat-${cat.id}`}>
                        <div className="relative h-20">
                          <img src={cat.image_url || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200'}
                            alt={cat.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <p className="absolute bottom-1.5 left-2 text-white text-xs font-bold">{cat.name}</p>
                        </div>
                        <div className="p-2 bg-white">
                          <p className="text-xs text-gray-400 truncate">{cat.subtitle || '—'}</p>
                          <p className="text-xs text-gray-300 font-mono truncate">{cat.media_type_filter}</p>
                          <div className="flex gap-1 mt-1.5">
                            <button onClick={() => startEditCat(cat, group.id)} id={`edit-cat-${cat.id}`}
                              className="flex-1 text-xs py-0.5 border border-teal-200 text-teal-600 rounded hover:bg-teal-50">Edit</button>
                            <button onClick={() => toggleCatActive(cat)} id={`toggle-cat-${cat.id}`}
                              className={`text-xs px-1.5 py-0.5 rounded ${cat.is_active ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'}`}>
                              {cat.is_active ? '✓' : '✗'}
                            </button>
                            <button onClick={() => deleteCat(cat.id)} id={`delete-cat-${cat.id}`}
                              className="text-xs px-1.5 py-0.5 border border-red-100 text-red-500 rounded hover:bg-red-50">🗑</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
