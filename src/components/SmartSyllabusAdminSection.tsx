import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FileText,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  createSmartItem,
  createSmartSection,
  deleteSmartItem,
  deleteSmartSection,
  listSmartItemsBySection,
  listSmartSections,
  updateSmartItem,
  updateSmartSection,
} from '../services/dataService';
import {
  LIMITS,
  SmartClassLabel,
  SmartItem,
  SmartSection,
  StudyMaterialType,
} from '../types';

interface SmartSyllabusAdminSectionProps {
  showToast: (kind: 'success' | 'error', text: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (key: string | null) => void;
}

export function SmartSyllabusAdminSection({
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: SmartSyllabusAdminSectionProps) {
  const [sections, setSections] = useState<SmartSection[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState('');
  const [items, setItems] = useState<SmartItem[]>([]);
  const [loadingSections, setLoadingSections] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Section form state
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionTitle, setSectionTitle] = useState('');
  const [sectionDesc, setSectionDesc] = useState('');
  const [sectionClass, setSectionClass] = useState<SmartClassLabel>('All');
  const [sectionOrder, setSectionOrder] = useState('1');
  const [sectionPublished, setSectionPublished] = useState(true);
  const [savingSection, setSavingSection] = useState(false);

  // Item form state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemType, setItemType] = useState<StudyMaterialType>('pdf');
  const [itemTitle, setItemTitle] = useState('');
  const [itemUrl, setItemUrl] = useState('');
  const [itemOrder, setItemOrder] = useState('1');
  const [itemPublished, setItemPublished] = useState(true);
  const [savingItem, setSavingItem] = useState(false);

  const loadSections = useCallback(async () => {
    setLoadingSections(true);
    setLoadError('');
    try {
      const rows = await listSmartSections({ includeUnpublished: true });
      setSections(rows);
      setSelectedSectionId((prev) =>
        prev && rows.some((s) => s.id === prev) ? prev : rows[0]?.id || ''
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load Smart Syllabus sections.';
      setLoadError(msg);
      showToast('error', msg);
    } finally {
      setLoadingSections(false);
    }
  }, [showToast]);

  const loadItems = useCallback(
    async (secId: string) => {
      if (!secId) {
        setItems([]);
        return;
      }
      try {
        const rows = await listSmartItemsBySection(secId, { includeUnpublished: true });
        setItems(rows);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to load section items.');
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadSections();
  }, [loadSections]);

  useEffect(() => {
    setEditingItemId(null);
    setItemTitle('');
    setItemUrl('');
    setItemPublished(true);
    loadItems(selectedSectionId);
  }, [selectedSectionId, loadItems]);

  useEffect(() => {
    if (!editingSectionId) setSectionOrder(String(sections.length + 1));
  }, [sections.length, editingSectionId]);

  useEffect(() => {
    if (!editingItemId) setItemOrder(String(items.length + 1));
  }, [items.length, selectedSectionId, editingItemId]);

  const resetSectionForm = () => {
    setEditingSectionId(null);
    setSectionTitle('');
    setSectionDesc('');
    setSectionClass('All');
    setSectionOrder(String(sections.length + 1));
    setSectionPublished(true);
  };

  const resetItemForm = () => {
    setEditingItemId(null);
    setItemTitle('');
    setItemUrl('');
    setItemOrder(String(items.length + 1));
    setItemPublished(true);
  };

  const handleSectionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSection(true);
    try {
      if (editingSectionId) {
        await updateSmartSection(editingSectionId, {
          title: sectionTitle,
          description: sectionDesc || null,
          class_label: sectionClass,
          sort_order: Number(sectionOrder) || 0,
          is_published: sectionPublished,
        });
        showToast('success', 'Smart Syllabus section updated.');
      } else {
        const created = await createSmartSection({
          title: sectionTitle,
          description: sectionDesc || null,
          class_label: sectionClass,
          sort_order: Number(sectionOrder) || 0,
          is_published: sectionPublished,
        });
        setSelectedSectionId(created.id);
        showToast('success', 'Smart Syllabus section created.');
      }
      resetSectionForm();
      await loadSections();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save section.');
    } finally {
      setSavingSection(false);
    }
  };

  const handleMoveSection = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const curr = sections[index];
    const swap = sections[target];
    try {
      const nextCurrOrder = swap.sort_order === curr.sort_order ? target + 1 : swap.sort_order;
      const nextSwapOrder = swap.sort_order === curr.sort_order ? index + 1 : curr.sort_order;
      await Promise.all([
        updateSmartSection(curr.id, {
          title: curr.title,
          description: curr.description,
          class_label: curr.class_label,
          sort_order: nextCurrOrder,
          is_published: curr.is_published,
        }),
        updateSmartSection(swap.id, {
          title: swap.title,
          description: swap.description,
          class_label: swap.class_label,
          sort_order: nextSwapOrder,
          is_published: swap.is_published,
        }),
      ]);
      showToast('success', 'Section order updated.');
      await loadSections();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reorder sections.');
    }
  };

  const handleItemSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSectionId) {
      showToast('error', 'Select or create a section first.');
      return;
    }
    setSavingItem(true);
    try {
      if (editingItemId) {
        await updateSmartItem(editingItemId, {
          material_type: itemType,
          title: itemTitle,
          url: itemUrl,
          sort_order: Number(itemOrder) || 0,
          is_published: itemPublished,
        });
        showToast('success', 'Item updated.');
      } else {
        await createSmartItem({
          section_id: selectedSectionId,
          material_type: itemType,
          title: itemTitle,
          url: itemUrl,
          sort_order: Number(itemOrder) || 0,
          is_published: itemPublished,
        });
        showToast('success', itemType === 'pdf' ? 'PDF added to Smart Syllabus.' : 'Video added to Smart Syllabus.');
      }
      resetItemForm();
      await loadItems(selectedSectionId);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save item.');
    } finally {
      setSavingItem(false);
    }
  };

  const activeSection = sections.find((s) => s.id === selectedSectionId) || null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Smart Syllabus Manager</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Create custom sections (e.g. Smart Syllabus, Important Questions, Guess Papers) and attach
          PDFs or videos. Items added here appear <strong>only</strong> on the Smart Syllabus page.
        </p>
      </div>

      {loadError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-sm text-amber-900">
          {loadError}
        </div>
      )}

      {/* 1. Create / Edit Custom Section */}
      <form onSubmit={handleSectionSubmit} className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-brand-navy">
          {editingSectionId ? 'Edit Custom Section' : 'Create Custom Section'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">
              Section Title
            </label>
            <input
              type="text"
              required
              maxLength={LIMITS.SMART_SECTION_TITLE_MAX}
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              placeholder="e.g. Important Questions, Guess Paper 2026"
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">Class Tag</label>
            <select
              value={sectionClass}
              onChange={(e) => setSectionClass(e.target.value as SmartClassLabel)}
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            >
              <option value="All">All (Class 9 &amp; 10)</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 10">Class 10</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
            <input
              type="number"
              min={0}
              max={100000}
              value={sectionOrder}
              onChange={(e) => setSectionOrder(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1">
            Short Description (Optional)
          </label>
          <input
            type="text"
            maxLength={LIMITS.SMART_SECTION_DESC_MAX}
            value={sectionDesc}
            onChange={(e) => setSectionDesc(e.target.value)}
            placeholder="e.g. Board exam most repeated short and long questions"
            className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
          <input
            type="checkbox"
            checked={sectionPublished}
            onChange={(e) => setSectionPublished(e.target.checked)}
            className="w-4 h-4 accent-brand-purple rounded"
          />
          Published (visible on Smart Syllabus page)
        </label>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={savingSection}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingSectionId ? 'Update Section' : 'Add Section'}
          </button>
          {editingSectionId && (
            <button
              type="button"
              onClick={resetSectionForm}
              className="px-4 py-2.5 rounded-xl bg-brand-gray text-brand-navy text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* 2. Existing Custom Sections List */}
      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-gray">
          <h2 className="text-base font-bold text-brand-navy">
            Custom Sections ({sections.length})
          </h2>
        </div>
        {loadingSections ? (
          <div className="p-6 text-sm text-brand-navy/60">Loading sections...</div>
        ) : sections.length === 0 ? (
          <p className="p-6 text-sm text-brand-navy/60">
            No custom sections created yet. Add one above (for example: <strong>Smart Syllabus</strong> or <strong>Important Questions</strong>).
          </p>
        ) : (
          <div className="divide-y divide-brand-gray">
            {sections.map((sec, idx) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <div
                  key={sec.id}
                  className={`px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isSelected ? 'bg-brand-purple-soft/50' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-navy">
                      {sec.title}
                      <span className="text-xs font-medium text-brand-purple ml-2">
                        {sec.class_label === 'All' ? 'Class 9 & 10' : sec.class_label}
                      </span>
                      <span className="text-xs font-normal text-brand-navy/45 ml-2 tabular-nums">
                        Order {sec.sort_order}
                      </span>
                    </p>
                    {sec.description && (
                      <p className="text-xs text-brand-navy/60 mt-0.5 truncate max-w-lg">
                        {sec.description}
                      </p>
                    )}
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        sec.is_published ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {sec.is_published ? 'Published' : 'Unpublished (Draft)'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveSection(idx, -1)}
                      aria-label="Move up"
                      className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => handleMoveSection(idx, 1)}
                      aria-label="Move down"
                      className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                        isSelected
                          ? 'bg-brand-purple text-white'
                          : 'bg-brand-purple-soft text-brand-purple hover:bg-brand-purple-light'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      PDFs &amp; Links
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await updateSmartSection(sec.id, {
                            title: sec.title,
                            description: sec.description,
                            class_label: sec.class_label,
                            sort_order: sec.sort_order,
                            is_published: !sec.is_published,
                          });
                          showToast('success', sec.is_published ? 'Section unpublished.' : 'Section published.');
                          await loadSections();
                        } catch (err) {
                          showToast('error', err instanceof Error ? err.message : 'Failed to update section.');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-gray text-brand-navy text-xs font-medium cursor-pointer"
                    >
                      {sec.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {sec.is_published ? 'Hide' : 'Show'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSectionId(sec.id);
                        setSectionTitle(sec.title);
                        setSectionDesc(sec.description || '');
                        setSectionClass(sec.class_label);
                        setSectionOrder(String(sec.sort_order));
                        setSectionPublished(sec.is_published);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-purple-soft text-brand-purple text-xs font-medium cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    {confirmDeleteKey === `smartsec:${sec.id}` ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteSmartSection(sec.id);
                              setConfirmDeleteKey(null);
                              showToast('success', 'Section deleted.');
                              await loadSections();
                            } catch (err) {
                              showToast('error', err instanceof Error ? err.message : 'Failed to delete section.');
                            }
                          }}
                          className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-medium cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="px-2.5 py-2 rounded-xl bg-brand-gray text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`smartsec:${sec.id}`)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Attach PDFs & Videos inside Selected Custom Section */}
      {activeSection && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleItemSubmit}
            className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm space-y-4"
          >
            <div>
              <p className="text-xs font-semibold text-brand-purple mb-0.5">
                Selected Section
              </p>
              <h2 className="text-base font-bold text-brand-navy">
                {editingItemId ? 'Edit Item' : 'Add PDF / Video'} — {activeSection.title}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-brand-gray">
              <button
                type="button"
                onClick={() => setItemType('pdf')}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  itemType === 'pdf' ? 'bg-brand-purple text-white shadow-sm' : 'text-brand-navy/70'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                PDF (Google Drive)
              </button>
              <button
                type="button"
                onClick={() => setItemType('youtube')}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  itemType === 'youtube' ? 'bg-brand-navy text-white shadow-sm' : 'text-brand-navy/70'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                YouTube Video
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">
                {itemType === 'pdf' ? 'PDF Title' : 'Video Title'}
              </label>
              <input
                type="text"
                required
                maxLength={LIMITS.MATERIAL_TITLE_MAX}
                value={itemTitle}
                onChange={(e) => setItemTitle(e.target.value)}
                placeholder={
                  itemType === 'pdf'
                    ? 'e.g. Class 9 Important Long Questions'
                    : 'e.g. Smart Syllabus Overview'
                }
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">
                {itemType === 'pdf' ? 'Google Drive / PDF URL' : 'YouTube URL'}
              </label>
              <input
                type="url"
                required
                maxLength={LIMITS.MATERIAL_URL_MAX}
                value={itemUrl}
                onChange={(e) => setItemUrl(e.target.value)}
                placeholder={
                  itemType === 'pdf'
                    ? 'https://drive.google.com/file/d/.../view'
                    : 'https://www.youtube.com/watch?v=...'
                }
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={100000}
                value={itemOrder}
                onChange={(e) => setItemOrder(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
              <input
                type="checkbox"
                checked={itemPublished}
                onChange={(e) => setItemPublished(e.target.checked)}
                className="w-4 h-4 accent-brand-purple rounded"
              />
              Published
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingItem}
                className="px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
              >
                {editingItemId ? 'Update Item' : 'Save Item'}
              </button>
              {editingItemId && (
                <button
                  type="button"
                  onClick={resetItemForm}
                  className="px-4 py-2.5 rounded-xl bg-brand-gray text-sm cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-brand-gray">
              <h3 className="text-base font-bold text-brand-navy">
                Items in &ldquo;{activeSection.title}&rdquo; ({items.length})
              </h3>
            </div>
            {items.length === 0 ? (
              <p className="p-6 text-sm text-brand-navy/60">
                No PDFs or videos attached to this section yet.
              </p>
            ) : (
              <div className="divide-y divide-brand-gray">
                {items.map((item) => (
                  <div key={item.id} className="px-6 py-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-purple mb-0.5">
                        {item.material_type === 'pdf' ? 'PDF Notes' : 'YouTube Video'} ·{' '}
                        <span className={item.is_published ? 'text-emerald-700' : 'text-amber-700'}>
                          {item.is_published ? 'Published' : 'Unpublished'}
                        </span>
                      </p>
                      <p className="text-sm font-semibold text-brand-navy truncate">{item.title}</p>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-navy/55 hover:text-brand-purple truncate block max-w-md"
                      >
                        {item.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItemId(item.id);
                          setItemType(item.material_type);
                          setItemTitle(item.title);
                          setItemUrl(item.url);
                          setItemOrder(String(item.sort_order));
                          setItemPublished(item.is_published);
                        }}
                        className="p-2 rounded-lg bg-brand-purple-soft text-brand-purple cursor-pointer"
                        aria-label="Edit item"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteKey === `smartitem:${item.id}` ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await deleteSmartItem(item.id);
                                setConfirmDeleteKey(null);
                                showToast('success', 'Item deleted.');
                                await loadItems(selectedSectionId);
                              } catch (err) {
                                showToast('error', err instanceof Error ? err.message : 'Failed to delete item.');
                              }
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-brand-gray text-brand-navy text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(`smartitem:${item.id}`)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
