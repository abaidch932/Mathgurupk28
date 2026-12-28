import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BookMarked,
  BookOpen,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Layers,
  LogOut,
  MessageSquare,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { SmartSyllabusAdminSection } from '../components/SmartSyllabusAdminSection';
import { useAuth } from '../context/AuthContext';
import {
  createChapter,
  createClass,
  createExercise,
  createStudyMaterial,
  deleteChapter,
  deleteClass,
  deleteComment,
  deleteExercise,
  deleteStudyMaterial,
  listAllChapters,
  listAllComments,
  listAllExercises,
  listClasses,
  listMaterialsByExercise,
  updateChapter,
  updateClass,
  updateCommentStatus,
  updateExercise,
  updateStudyMaterial,
} from '../services/dataService';
import {
  Chapter,
  CommentStatus,
  Exercise,
  LIMITS,
  MathClass,
  slugify,
  StudentComment,
  StudyMaterial,
  StudyMaterialType,
} from '../types';

type AdminTab = 'classes' | 'chapters' | 'exercises' | 'materials' | 'smart' | 'comments';

export function AdminDashboardPage() {
  const { user, authReady, isAdmin, adminChecked, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('classes');
  const [classes, setClasses] = useState<MathClass[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [comments, setComments] = useState<StudentComment[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedChapterId, setSelectedChapterId] = useState('');
  const [selectedExerciseId, setSelectedExerciseId] = useState('');

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    if (authReady && adminChecked && (!user || !isAdmin)) {
      navigate('/admin/login', { replace: true });
    }
  }, [authReady, adminChecked, user, isAdmin, navigate]);

  const loadCoreData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [cls, ch, ex, cmt] = await Promise.all([
        listClasses({ includeUnpublished: true }),
        listAllChapters({ includeUnpublished: true }),
        listAllExercises({ includeUnpublished: true }),
        listAllComments(),
      ]);
      setClasses(cls);
      setChapters(ch);
      setExercises(ex);
      setComments(cmt);
      setSelectedClassId((prev) => (prev && cls.some((c) => c.id === prev) ? prev : cls[0]?.id || ''));
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load data from Supabase.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (authReady && adminChecked && isAdmin) {
      loadCoreData();
    }
  }, [authReady, adminChecked, isAdmin, loadCoreData]);

  const filteredChapters = useMemo(
    () =>
      chapters
        .filter((c) => c.class_id === selectedClassId)
        .sort((a, b) => a.sort_order - b.sort_order),
    [chapters, selectedClassId]
  );

  useEffect(() => {
    setSelectedChapterId((prev) =>
      prev && filteredChapters.some((c) => c.id === prev) ? prev : filteredChapters[0]?.id || ''
    );
  }, [filteredChapters]);

  const filteredExercises = useMemo(
    () =>
      exercises
        .filter((e) => e.chapter_id === selectedChapterId)
        .sort((a, b) => a.sort_order - b.sort_order),
    [exercises, selectedChapterId]
  );

  useEffect(() => {
    setSelectedExerciseId((prev) =>
      prev && filteredExercises.some((e) => e.id === prev) ? prev : filteredExercises[0]?.id || ''
    );
  }, [filteredExercises]);

  const loadMaterials = useCallback(
    async (exerciseId: string) => {
      if (!exerciseId) {
        setMaterials([]);
        return;
      }
      try {
        const rows = await listMaterialsByExercise(exerciseId, { includeUnpublished: true });
        setMaterials(rows);
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to load study materials.');
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (tab === 'materials' && selectedExerciseId && isAdmin) {
      loadMaterials(selectedExerciseId);
    }
  }, [tab, selectedExerciseId, isAdmin, loadMaterials]);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  if (!authReady || !adminChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-gray">
        <p className="text-sm text-brand-navy/65">Verifying admin authorization...</p>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  const pendingCount = comments.filter((c) => c.status === 'pending').length;

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof Layers; count?: number }> = [
    { id: 'classes', label: 'Manage Classes', icon: Layers },
    { id: 'chapters', label: 'Manage Chapters', icon: BookOpen },
    { id: 'exercises', label: 'Manage Exercises', icon: FolderOpen },
    { id: 'materials', label: 'Manage PDFs & Videos', icon: FileText },
    { id: 'smart', label: 'Smart Syllabus', icon: BookMarked },
    { id: 'comments', label: 'Manage Comments', icon: MessageSquare, count: pendingCount },
  ];

  return (
    <div className="min-h-screen bg-brand-gray/70 flex flex-col lg:flex-row">
      <aside className="lg:w-72 bg-brand-navy text-white flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-white/10">
          <Logo variant="light" />
        </div>

        <nav className="p-4 flex-1 space-y-1.5" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setConfirmDeleteKey(null);
                }}
                className={`w-full px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-brand-purple text-white shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-xs font-semibold tabular-nums bg-white/20 px-2 py-0.5 rounded-lg">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-3 py-1.5 text-xs text-white/60 truncate" title={user.email || ''}>
            {user.email}
          </div>
          <Link
            to="/"
            className="w-full px-4 py-2.5 rounded-xl text-sm text-white/80 hover:bg-white/10 transition-colors flex items-center gap-2.5"
          >
            <ExternalLink className="w-4 h-4" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-4 py-2.5 rounded-xl text-sm text-white/80 hover:bg-red-500/20 hover:text-red-200 transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
        {toast && (
          <div
            role="status"
            className={`mb-6 rounded-2xl px-5 py-3.5 text-sm font-medium flex items-center justify-between gap-3 ${
              toast.kind === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss" className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 rounded-3xl bg-white animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {tab === 'classes' && (
              <ClassesSection
                classes={classes}
                onRefresh={loadCoreData}
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}

            {tab === 'chapters' && (
              <ChaptersSection
                classes={classes}
                chapters={filteredChapters}
                selectedClassId={selectedClassId}
                onSelectClass={setSelectedClassId}
                onRefresh={loadCoreData}
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}

            {tab === 'exercises' && (
              <ExercisesSection
                classes={classes}
                chapters={filteredChapters}
                exercises={filteredExercises}
                selectedClassId={selectedClassId}
                selectedChapterId={selectedChapterId}
                onSelectClass={setSelectedClassId}
                onSelectChapter={setSelectedChapterId}
                onOpenMaterials={(exId) => {
                  setSelectedExerciseId(exId);
                  setTab('materials');
                }}
                onRefresh={loadCoreData}
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}

            {tab === 'materials' && (
              <MaterialsSection
                classes={classes}
                chapters={filteredChapters}
                exercises={filteredExercises}
                selectedClassId={selectedClassId}
                selectedChapterId={selectedChapterId}
                selectedExerciseId={selectedExerciseId}
                onSelectClass={setSelectedClassId}
                onSelectChapter={setSelectedChapterId}
                onSelectExercise={setSelectedExerciseId}
                materials={materials}
                onRefresh={() => loadMaterials(selectedExerciseId)}
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}

            {tab === 'smart' && (
              <SmartSyllabusAdminSection
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}

            {tab === 'comments' && (
              <CommentsSection
                comments={comments}
                onRefresh={loadCoreData}
                showToast={showToast}
                confirmDeleteKey={confirmDeleteKey}
                setConfirmDeleteKey={setConfirmDeleteKey}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

// ---------- 1. Manage Classes ----------
function ClassesSection({
  classes,
  onRefresh,
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: {
  classes: MathClass[];
  onRefresh: () => Promise<void>;
  showToast: (k: 'success' | 'error', t: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (k: string | null) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editingId) setSortOrder(String(classes.length + 1));
  }, [classes.length, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setSortOrder(String(classes.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug || slugify(name),
        sort_order: Number(sortOrder) || 0,
        is_published: isPublished,
      };
      if (editingId) {
        await updateClass(editingId, { ...payload, slug: payload.slug });
        showToast('success', 'Class updated.');
      } else {
        await createClass(payload);
        showToast('success', 'Class added.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save class.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (cls: MathClass) => {
    try {
      await updateClass(cls.id, {
        name: cls.name,
        slug: cls.slug,
        sort_order: cls.sort_order,
        is_published: !cls.is_published,
      });
      showToast('success', cls.is_published ? 'Class unpublished.' : 'Class published.');
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update class status.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Manage Classes</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Add, edit, delete, and publish/unpublish classes stored in Supabase.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-brand-navy">
          {editingId ? 'Edit Class' : 'Add New Class'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">Class Name</label>
            <input
              type="text"
              required
              maxLength={LIMITS.CLASS_NAME_MAX}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g. Class 9"
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">Slug</label>
            <input
              type="text"
              required
              maxLength={LIMITS.SLUG_MAX}
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="class-9"
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
            <input
              type="number"
              min={0}
              max={100000}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="w-4 h-4 accent-brand-purple rounded"
          />
          Published (visible on public website)
        </label>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'Update Class' : 'Add Class'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 rounded-xl bg-brand-gray text-brand-navy text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-gray">
          <h2 className="text-base font-bold text-brand-navy">Existing Classes ({classes.length})</h2>
        </div>
        {classes.length === 0 ? (
          <p className="p-6 text-sm text-brand-navy/60">
            No classes yet. Run <code className="text-xs bg-brand-gray px-1.5 py-0.5 rounded">supabase/seed.sql</code> or add Class 9 and Class 10 above.
          </p>
        ) : (
          <div className="divide-y divide-brand-gray">
            {classes.map((cls) => (
              <div key={cls.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-navy">
                    {cls.name}{' '}
                    <span className="text-xs font-normal text-brand-navy/50 ml-1">/{cls.slug}</span>
                    <span className="text-xs font-normal text-brand-navy/45 ml-2 tabular-nums">Order {cls.sort_order}</span>
                  </p>
                  <p className={`text-xs font-medium mt-0.5 ${cls.is_published ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {cls.is_published ? 'Published' : 'Unpublished (Draft)'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePublish(cls)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-gray text-brand-navy text-xs font-medium cursor-pointer"
                  >
                    {cls.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {cls.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cls.id);
                      setName(cls.name);
                      setSlug(cls.slug);
                      setSortOrder(String(cls.sort_order));
                      setIsPublished(cls.is_published);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-purple-soft text-brand-purple text-xs font-medium cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {confirmDeleteKey === `class:${cls.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteClass(cls.id);
                            setConfirmDeleteKey(null);
                            showToast('success', 'Class deleted.');
                            await onRefresh();
                          } catch (err) {
                            showToast('error', err instanceof Error ? err.message : 'Failed to delete class.');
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
                      onClick={() => setConfirmDeleteKey(`class:${cls.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 2. Manage Chapters ----------
function ChaptersSection({
  classes,
  chapters,
  selectedClassId,
  onSelectClass,
  onRefresh,
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: {
  classes: MathClass[];
  chapters: Chapter[];
  selectedClassId: string;
  onSelectClass: (id: string) => void;
  onRefresh: () => Promise<void>;
  showToast: (k: 'success' | 'error', t: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (k: string | null) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [chapterNumber, setChapterNumber] = useState('');
  const [chapterName, setChapterName] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editingId) setSortOrder(String(chapters.length + 1));
  }, [chapters.length, selectedClassId, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setChapterNumber('');
    setChapterName('');
    setSortOrder(String(chapters.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) {
      showToast('error', 'Select or create a class first.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateChapter(editingId, {
          chapter_number: chapterNumber,
          chapter_name: chapterName,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', 'Chapter updated.');
      } else {
        await createChapter({
          class_id: selectedClassId,
          chapter_number: chapterNumber,
          chapter_name: chapterName,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', 'Chapter added.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save chapter.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= chapters.length) return;
    const curr = chapters[index];
    const swap = chapters[target];
    try {
      const nextCurrOrder = swap.sort_order === curr.sort_order ? target + 1 : swap.sort_order;
      const nextSwapOrder = swap.sort_order === curr.sort_order ? index + 1 : curr.sort_order;
      await Promise.all([
        updateChapter(curr.id, {
          chapter_number: curr.chapter_number,
          chapter_name: curr.chapter_name,
          sort_order: nextCurrOrder,
          is_published: curr.is_published,
        }),
        updateChapter(swap.id, {
          chapter_number: swap.chapter_number,
          chapter_name: swap.chapter_name,
          sort_order: nextSwapOrder,
          is_published: swap.is_published,
        }),
      ]);
      showToast('success', 'Chapter order updated.');
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reorder chapters.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Manage Chapters</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Select a class to add, edit, reorder, publish, or delete chapters.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm">
        <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Select Class</label>
        <select
          value={selectedClassId}
          onChange={(e) => {
            onSelectClass(e.target.value);
            resetForm();
          }}
          className="w-full sm:w-80 h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
        >
          {classes.length === 0 && <option value="">No classes available</option>}
          {classes.map((cls) => (
            <option key={cls.id} value={cls.id}>{cls.name}</option>
          ))}
        </select>
      </div>

      {selectedClassId && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-brand-navy">
            {editingId ? 'Edit Chapter' : 'Add New Chapter'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Chapter Number</label>
              <input
                type="text"
                required
                maxLength={LIMITS.CHAPTER_NUMBER_MAX}
                value={chapterNumber}
                onChange={(e) => setChapterNumber(e.target.value)}
                placeholder="e.g. 1"
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Chapter Name</label>
              <input
                type="text"
                required
                maxLength={LIMITS.CHAPTER_NAME_MAX}
                value={chapterName}
                onChange={(e) => setChapterName(e.target.value)}
                placeholder="e.g. Real Numbers"
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={100000}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 accent-brand-purple rounded"
            />
            Published
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Update Chapter' : 'Add Chapter'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl bg-brand-gray text-brand-navy text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-gray">
          <h2 className="text-base font-bold text-brand-navy">Chapters ({chapters.length})</h2>
        </div>
        {chapters.length === 0 ? (
          <p className="p-6 text-sm text-brand-navy/60">No chapters added for this class yet.</p>
        ) : (
          <div className="divide-y divide-brand-gray">
            {chapters.map((ch, idx) => (
              <div key={ch.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-navy tabular-nums">
                    Chapter {ch.chapter_number} – {ch.chapter_name}
                    <span className="text-xs font-normal text-brand-navy/45 ml-2">Order {ch.sort_order}</span>
                  </p>
                  <p className={`text-xs font-medium mt-0.5 ${ch.is_published ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {ch.is_published ? 'Published' : 'Unpublished'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button type="button" disabled={idx === 0} onClick={() => handleMove(idx, -1)} aria-label="Move up" className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" disabled={idx === chapters.length - 1} onClick={() => handleMove(idx, 1)} aria-label="Move down" className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(ch.id);
                      setChapterNumber(ch.chapter_number);
                      setChapterName(ch.chapter_name);
                      setSortOrder(String(ch.sort_order));
                      setIsPublished(ch.is_published);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-purple-soft text-brand-purple text-xs font-medium cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {confirmDeleteKey === `ch:${ch.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteChapter(ch.id);
                            setConfirmDeleteKey(null);
                            showToast('success', 'Chapter deleted.');
                            await onRefresh();
                          } catch (err) {
                            showToast('error', err instanceof Error ? err.message : 'Failed to delete chapter.');
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-medium cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteKey(null)} className="px-2.5 py-2 rounded-xl bg-brand-gray text-xs cursor-pointer">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`ch:${ch.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 3. Manage Exercises ----------
function ExercisesSection({
  classes,
  chapters,
  exercises,
  selectedClassId,
  selectedChapterId,
  onSelectClass,
  onSelectChapter,
  onOpenMaterials,
  onRefresh,
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: {
  classes: MathClass[];
  chapters: Chapter[];
  exercises: Exercise[];
  selectedClassId: string;
  selectedChapterId: string;
  onSelectClass: (id: string) => void;
  onSelectChapter: (id: string) => void;
  onOpenMaterials: (exerciseId: string) => void;
  onRefresh: () => Promise<void>;
  showToast: (k: 'success' | 'error', t: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (k: string | null) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [exerciseNumber, setExerciseNumber] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editingId) setSortOrder(String(exercises.length + 1));
  }, [exercises.length, selectedChapterId, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setExerciseNumber('');
    setExerciseName('');
    setSortOrder(String(exercises.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedChapterId) {
      showToast('error', 'Select a chapter first.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateExercise(editingId, {
          exercise_number: exerciseNumber,
          exercise_name: exerciseName || null,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', 'Exercise updated.');
      } else {
        await createExercise({
          chapter_id: selectedChapterId,
          exercise_number: exerciseNumber,
          exercise_name: exerciseName || null,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', 'Exercise added.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save exercise.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= exercises.length) return;
    const curr = exercises[index];
    const swap = exercises[target];
    try {
      const nextCurrOrder = swap.sort_order === curr.sort_order ? target + 1 : swap.sort_order;
      const nextSwapOrder = swap.sort_order === curr.sort_order ? index + 1 : curr.sort_order;
      await Promise.all([
        updateExercise(curr.id, {
          exercise_number: curr.exercise_number,
          exercise_name: curr.exercise_name,
          sort_order: nextCurrOrder,
          is_published: curr.is_published,
        }),
        updateExercise(swap.id, {
          exercise_number: swap.exercise_number,
          exercise_name: swap.exercise_name,
          sort_order: nextSwapOrder,
          is_published: swap.is_published,
        }),
      ]);
      showToast('success', 'Exercise order updated.');
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to reorder exercises.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Manage Exercises</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Select Class → Chapter to manage unlimited exercises.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Class</label>
          <select
            value={selectedClassId}
            onChange={(e) => {
              onSelectClass(e.target.value);
              resetForm();
            }}
            className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          >
            {classes.length === 0 && <option value="">No classes</option>}
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>{cls.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Chapter</label>
          <select
            value={selectedChapterId}
            onChange={(e) => {
              onSelectChapter(e.target.value);
              resetForm();
            }}
            className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          >
            {chapters.length === 0 && <option value="">No chapters</option>}
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chapter {ch.chapter_number} – {ch.chapter_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedChapterId && (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-brand-navy">
            {editingId ? 'Edit Exercise' : 'Add New Exercise'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Exercise Number</label>
              <input
                type="text"
                required
                maxLength={LIMITS.EXERCISE_NUMBER_MAX}
                value={exerciseNumber}
                onChange={(e) => setExerciseNumber(e.target.value)}
                placeholder="e.g. 1.1"
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Exercise Name (Optional)</label>
              <input
                type="text"
                maxLength={LIMITS.EXERCISE_NAME_MAX}
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                placeholder="e.g. Order of a Matrix"
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={100000}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-4 h-4 accent-brand-purple rounded"
            />
            Published
          </label>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Update Exercise' : 'Add Exercise'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl bg-brand-gray text-brand-navy text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-gray">
          <h2 className="text-base font-bold text-brand-navy">Exercises ({exercises.length})</h2>
        </div>
        {exercises.length === 0 ? (
          <p className="p-6 text-sm text-brand-navy/60">No exercises in this chapter yet.</p>
        ) : (
          <div className="divide-y divide-brand-gray">
            {exercises.map((ex, idx) => (
              <div key={ex.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-navy tabular-nums">
                    Exercise {ex.exercise_number}
                    {ex.exercise_name ? ` – ${ex.exercise_name}` : ''}
                    <span className="text-xs font-normal text-brand-navy/45 ml-2">Order {ex.sort_order}</span>
                  </p>
                  <p className={`text-xs font-medium mt-0.5 ${ex.is_published ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {ex.is_published ? 'Published' : 'Unpublished'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button type="button" disabled={idx === 0} onClick={() => handleMove(idx, -1)} aria-label="Move up" className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" disabled={idx === exercises.length - 1} onClick={() => handleMove(idx, 1)} aria-label="Move down" className="p-2 rounded-xl bg-brand-gray text-brand-navy/75 hover:bg-brand-purple-light hover:text-brand-purple disabled:opacity-35 cursor-pointer">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenMaterials(ex.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-purple text-white text-xs font-medium hover:bg-brand-purple-dark cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    PDF &amp; Video
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(ex.id);
                      setExerciseNumber(ex.exercise_number);
                      setExerciseName(ex.exercise_name || '');
                      setSortOrder(String(ex.sort_order));
                      setIsPublished(ex.is_published);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-purple-soft text-brand-purple text-xs font-medium cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  {confirmDeleteKey === `ex:${ex.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteExercise(ex.id);
                            setConfirmDeleteKey(null);
                            showToast('success', 'Exercise deleted.');
                            await onRefresh();
                          } catch (err) {
                            showToast('error', err instanceof Error ? err.message : 'Failed to delete exercise.');
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-medium cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteKey(null)} className="px-2.5 py-2 rounded-xl bg-brand-gray text-xs cursor-pointer">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`ex:${ex.id}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 4. Manage PDFs & Videos ----------
function MaterialsSection({
  classes,
  chapters,
  exercises,
  selectedClassId,
  selectedChapterId,
  selectedExerciseId,
  onSelectClass,
  onSelectChapter,
  onSelectExercise,
  materials,
  onRefresh,
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: {
  classes: MathClass[];
  chapters: Chapter[];
  exercises: Exercise[];
  selectedClassId: string;
  selectedChapterId: string;
  selectedExerciseId: string;
  onSelectClass: (id: string) => void;
  onSelectChapter: (id: string) => void;
  onSelectExercise: (id: string) => void;
  materials: StudyMaterial[];
  onRefresh: () => Promise<void>;
  showToast: (k: 'success' | 'error', t: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (k: string | null) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [materialType, setMaterialType] = useState<StudyMaterialType>('pdf');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setIsPublished(true);
  }, [selectedClassId, selectedChapterId, selectedExerciseId]);

  useEffect(() => {
    if (!editingId) setSortOrder(String(materials.length + 1));
  }, [materials.length, selectedExerciseId, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setSortOrder(String(materials.length + 1));
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedExerciseId) {
      showToast('error', 'Select an exercise first.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateStudyMaterial(editingId, {
          material_type: materialType,
          title,
          url,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', 'Study material updated.');
      } else {
        await createStudyMaterial({
          exercise_id: selectedExerciseId,
          material_type: materialType,
          title,
          url,
          sort_order: Number(sortOrder) || 0,
          is_published: isPublished,
        });
        showToast('success', materialType === 'pdf' ? 'PDF saved.' : 'YouTube video saved.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Manage PDFs &amp; Videos</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Select Class → Chapter → Exercise to attach Google Drive PDF URLs and YouTube video links.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Class</label>
          <select
            value={selectedClassId}
            onChange={(e) => onSelectClass(e.target.value)}
            className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Chapter</label>
          <select
            value={selectedChapterId}
            onChange={(e) => onSelectChapter(e.target.value)}
            className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          >
            {chapters.length === 0 && <option value="">No chapters</option>}
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                Chapter {ch.chapter_number} – {ch.chapter_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-brand-navy/70 mb-1.5">Exercise</label>
          <select
            value={selectedExerciseId}
            onChange={(e) => onSelectExercise(e.target.value)}
            className="w-full h-11 px-4 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
          >
            {exercises.length === 0 && <option value="">No exercises</option>}
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                Exercise {ex.exercise_number}{ex.exercise_name ? ` – ${ex.exercise_name}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedExerciseId ? (
        <div className="bg-white rounded-3xl p-8 text-center text-sm text-brand-navy/65">
          Select a Class, Chapter, and Exercise above to attach PDFs and YouTube videos.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-brand-navy">
              {editingId ? 'Edit Study Material' : 'Add PDF or YouTube Video'}
            </h2>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-brand-gray">
              <button
                type="button"
                onClick={() => setMaterialType('pdf')}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  materialType === 'pdf' ? 'bg-brand-purple text-white shadow-sm' : 'text-brand-navy/70'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                PDF (Google Drive)
              </button>
              <button
                type="button"
                onClick={() => setMaterialType('youtube')}
                className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  materialType === 'youtube' ? 'bg-brand-navy text-white shadow-sm' : 'text-brand-navy/70'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                YouTube Video
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">
                {materialType === 'pdf' ? 'PDF Title' : 'Video Title'}
              </label>
              <input
                type="text"
                required
                maxLength={LIMITS.MATERIAL_TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={materialType === 'pdf' ? 'Exercise 1.1 Solved Notes' : 'Exercise 1.1 Full Lecture'}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">
                {materialType === 'pdf' ? 'Google Drive URL' : 'YouTube URL'}
              </label>
              <input
                type="url"
                required
                maxLength={LIMITS.MATERIAL_URL_MAX}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={materialType === 'pdf' ? 'https://drive.google.com/file/d/.../view' : 'https://www.youtube.com/watch?v=...'}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-navy/70 mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={100000}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-brand-gray/70 border border-brand-gray text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-purple focus:bg-white"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-brand-navy cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 accent-brand-purple rounded"
              />
              Published
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors disabled:opacity-60 cursor-pointer"
              >
                {editingId ? 'Update Material' : 'Save Material'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="px-4 py-2.5 rounded-xl bg-brand-gray text-sm cursor-pointer">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-brand-gray">
              <h3 className="text-base font-bold text-brand-navy">
                Attached Resources ({materials.length})
              </h3>
            </div>
            {materials.length === 0 ? (
              <p className="p-6 text-sm text-brand-navy/60">No PDFs or videos attached to this exercise yet.</p>
            ) : (
              <div className="divide-y divide-brand-gray">
                {materials.map((m) => (
                  <div key={m.id} className="px-6 py-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-purple mb-0.5">
                        {m.material_type === 'pdf' ? 'PDF Notes' : 'YouTube Video'} ·{' '}
                        <span className={m.is_published ? 'text-emerald-700' : 'text-amber-700'}>
                          {m.is_published ? 'Published' : 'Unpublished'}
                        </span>
                      </p>
                      <p className="text-sm font-semibold text-brand-navy truncate">{m.title}</p>
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-navy/55 hover:text-brand-purple truncate block max-w-md"
                      >
                        {m.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(m.id);
                          setMaterialType(m.material_type);
                          setTitle(m.title);
                          setUrl(m.url);
                          setSortOrder(String(m.sort_order));
                          setIsPublished(m.is_published);
                        }}
                        className="p-2 rounded-lg bg-brand-purple-soft text-brand-purple cursor-pointer"
                        aria-label="Edit material"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteKey === `mat:${m.id}` ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await deleteStudyMaterial(m.id);
                                setConfirmDeleteKey(null);
                                showToast('success', 'Material deleted.');
                                await onRefresh();
                              } catch (err) {
                                showToast('error', err instanceof Error ? err.message : 'Failed to delete material.');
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
                          onClick={() => setConfirmDeleteKey(`mat:${m.id}`)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 cursor-pointer"
                          aria-label="Delete material"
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

// ---------- 5. Manage Comments ----------
function CommentsSection({
  comments,
  onRefresh,
  showToast,
  confirmDeleteKey,
  setConfirmDeleteKey,
}: {
  comments: StudentComment[];
  onRefresh: () => Promise<void>;
  showToast: (k: 'success' | 'error', t: string) => void;
  confirmDeleteKey: string | null;
  setConfirmDeleteKey: (k: string | null) => void;
}) {
  const handleStatus = async (id: string, status: CommentStatus) => {
    try {
      await updateCommentStatus(id, status);
      showToast('success', `Comment marked as ${status}.`);
      await onRefresh();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update comment.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-navy">Manage Comments</h1>
        <p className="text-sm text-brand-navy/65 mt-1">
          Approve, reject, or delete student comments stored in Supabase.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
        {comments.length === 0 ? (
          <p className="p-8 text-sm text-brand-navy/60 text-center">No student comments yet.</p>
        ) : (
          <div className="divide-y divide-brand-gray">
            {comments.map((c) => (
              <div key={c.id} className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-brand-navy text-sm">{c.student_name}</span>
                    <span aria-hidden="true" className="text-brand-navy/30">·</span>
                    <span
                      className={`font-semibold capitalize ${
                        c.status === 'approved'
                          ? 'text-emerald-700'
                          : c.status === 'rejected'
                          ? 'text-red-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {c.status}
                    </span>
                    <span aria-hidden="true" className="text-brand-navy/30">·</span>
                    <time className="text-brand-navy/50 tabular-nums">
                      {new Date(c.created_at).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                  <p className="text-sm text-brand-navy/80 leading-relaxed whitespace-pre-line">
                    {c.comment}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {c.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(c.id, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}
                  {c.status !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => handleStatus(c.id, 'rejected')}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  )}
                  {confirmDeleteKey === `cmt:${c.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await deleteComment(c.id);
                            setConfirmDeleteKey(null);
                            showToast('success', 'Comment deleted.');
                            await onRefresh();
                          } catch (err) {
                            showToast('error', err instanceof Error ? err.message : 'Failed to delete comment.');
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="px-2.5 py-2 rounded-xl bg-brand-gray text-brand-navy text-xs font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`cmt:${c.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
