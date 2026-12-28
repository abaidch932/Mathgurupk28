import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  ExternalLink,
  FileText,
  List,
  Minus,
  PlayCircle,
  Plus,
} from 'lucide-react';
import { ChapterAccordionSidebar } from '../components/ChapterAccordionSidebar';
import { CommentSection } from '../components/CommentSection';
import { getPdfDownloadUrl } from '../lib/mediaEmbed';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import {
  getClassBySlug,
  listChaptersByClass,
  listExercisesByChapterIds,
  listMaterialsByExerciseIds,
} from '../services/dataService';
import { Chapter, Exercise, isSafeExternalUrl, MathClass, SITE_ASSETS, StudyMaterial } from '../types';

type ViewTab = 'chapters' | 'exercises' | 'pdf' | 'videos';

export function ClassPage() {
  const { slug = 'class-9' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = (searchParams.get('view') as ViewTab | null) || 'chapters';
  const activeTab: ViewTab = ['chapters', 'exercises', 'pdf', 'videos'].includes(viewParam)
    ? viewParam
    : 'chapters';

  const [mathClass, setMathClass] = useState<MathClass | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    if (!isSupabaseConfigured) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const cls = await getClassBySlug(slug);
        if (!active) return;
        setMathClass(cls);
        if (!cls) {
          setChapters([]);
          setExercises([]);
          setMaterials([]);
          setExpandedChapters(new Set());
          return;
        }
        const chRows = await listChaptersByClass(cls.id);
        if (!active) return;
        setChapters(chRows);
        setExpandedChapters(chRows[0]?.id ? new Set([chRows[0].id]) : new Set());

        const exRows = await listExercisesByChapterIds(chRows.map((c) => c.id));
        if (!active) return;
        setExercises(exRows);

        const matRows = await listMaterialsByExerciseIds(exRows.map((e) => e.id));
        if (!active) return;
        setMaterials(matRows);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load class content right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) {
        next.delete(chapterId);
      } else {
        next.add(chapterId);
      }
      return next;
    });
  };

  const chapterMap = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);
  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const pdfMaterials = useMemo(() => materials.filter((m) => m.material_type === 'pdf'), [materials]);
  const videoMaterials = useMemo(() => materials.filter((m) => m.material_type === 'youtube'), [materials]);

  const fallbackTitle =
    slug === 'class-10'
      ? 'Class 10 Mathematics'
      : slug === 'class-9'
      ? 'Class 9 Mathematics'
      : slug.replace(/-/g, ' ');
  const classTitle = mathClass ? `${mathClass.name} Mathematics` : fallbackTitle;
  const heroImage = slug === 'class-10' ? SITE_ASSETS.class10Card : SITE_ASSETS.class9Card;

  const setTab = (next: ViewTab) => {
    if (next === 'chapters') setSearchParams({});
    else setSearchParams({ view: next });
  };

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-9 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-brand-navy/60 mb-4" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-purple transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-brand-navy font-medium">{mathClass?.name || fallbackTitle}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.16em] text-brand-purple mb-2">
                {(mathClass?.name || 'MATHEMATICS').toUpperCase()}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-brand-navy mb-3">
                {classTitle}
              </h1>
              <p className="text-base text-brand-navy/70 leading-relaxed max-w-2xl">
                Click the plus (+) icon beside any chapter to expand its exercises, PDF notes, and video lessons.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-brand-navy/70 tabular-nums">
                <span>{chapters.length} Chapters</span>
                <span aria-hidden="true">·</span>
                <span>{exercises.length} Exercises</span>
                <span aria-hidden="true">·</span>
                <span>{pdfMaterials.length} PDF Notes</span>
                <span aria-hidden="true">·</span>
                <span>{videoMaterials.length} Video Lessons</span>
              </div>
            </div>
            <div className="hidden lg:block lg:col-span-4">
              <div className="rounded-3xl overflow-hidden shadow-md border border-white max-w-xs ml-auto">
                <img
                  src={heroImage}
                  alt={classTitle}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover block"
                />
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white shadow-sm border border-brand-purple-light/80">
              {[
                { id: 'chapters' as const, label: 'Chapters & Solutions' },
                { id: 'exercises' as const, label: 'Exercise Wise' },
                { id: 'pdf' as const, label: 'PDF Notes' },
                { id: 'videos' as const, label: 'Video Lectures' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTab(tab.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-brand-purple text-white shadow-sm'
                      : 'text-brand-navy/75 hover:bg-brand-purple-soft hover:text-brand-purple'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {mathClass && chapters.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-navy text-white text-sm font-medium shadow-sm cursor-pointer"
              >
                <List className="w-4 h-4" />
                Chapters Menu
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex gap-8">
            <div className="hidden lg:block w-80 h-96 rounded-3xl bg-brand-gray animate-pulse shrink-0" />
            <div className="flex-1 space-y-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-20 rounded-2xl bg-brand-gray animate-pulse" />
              ))}
            </div>
          </div>
        ) : !mathClass ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-2xl mx-auto">
            <BookOpen className="w-12 h-12 text-brand-purple mx-auto mb-3" />
            <h2 className="text-xl font-bold text-brand-navy mb-2">
              {fallbackTitle} is not published yet
            </h2>
            <p className="text-sm text-brand-navy/70 mb-6">
              Once Supabase is connected and this class is published, chapters and exercises will appear here automatically.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-purple text-white text-sm font-medium hover:bg-brand-purple-dark transition-colors"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="flex items-start gap-8">
            <ChapterAccordionSidebar
              classTitle={classTitle}
              classSlug={mathClass.slug}
              chapters={chapters}
              exercises={exercises}
              defaultExpandedChapterId={chapters[0]?.id}
              mobileOpen={mobileDrawerOpen}
              onCloseMobile={() => setMobileDrawerOpen(false)}
            />

            <div className="flex-1 min-w-0">
              {activeTab === 'chapters' && (
                chapters.length === 0 ? (
                  <EmptyState
                    title="No chapters published yet"
                    description="Chapters added from the admin panel will appear here automatically."
                  />
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <h2 className="text-xl sm:text-2xl font-bold text-brand-navy">
                        Chapters &amp; Exercises
                      </h2>
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => setExpandedChapters(new Set(chapters.map((c) => c.id)))}
                          className="px-3 py-1.5 rounded-lg bg-brand-purple-soft text-brand-purple hover:bg-brand-purple-light cursor-pointer"
                        >
                          Expand All
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedChapters(new Set())}
                          className="px-3 py-1.5 rounded-lg bg-brand-gray text-brand-navy/70 cursor-pointer"
                        >
                          Collapse All
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {chapters.map((chapter) => {
                        const isExpanded = expandedChapters.has(chapter.id);
                        const chExercises = exercises
                          .filter((e) => e.chapter_id === chapter.id)
                          .sort((a, b) => a.sort_order - b.sort_order);

                        return (
                          <div
                            key={chapter.id}
                            className={`rounded-3xl border transition-all duration-150 overflow-hidden ${
                              isExpanded
                                ? 'border-brand-purple/40 bg-white shadow-md shadow-brand-purple/5'
                                : 'border-brand-gray bg-white shadow-sm hover:border-brand-purple-light'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleChapter(chapter.id)}
                              aria-expanded={isExpanded}
                              className="w-full px-5 sm:px-6 py-5 flex items-center gap-4 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-purple"
                            >
                              <span
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                  isExpanded
                                    ? 'bg-brand-purple text-white shadow-sm'
                                    : 'bg-brand-purple-light text-brand-purple'
                                }`}
                                aria-hidden="true"
                              >
                                {isExpanded ? (
                                  <Minus className="w-5 h-5" strokeWidth={2.5} />
                                ) : (
                                  <Plus className="w-5 h-5" strokeWidth={2.5} />
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <h3 className="text-base sm:text-lg font-bold text-brand-navy tabular-nums">
                                  Chapter {chapter.chapter_number} – {chapter.chapter_name}
                                </h3>
                              </div>

                              <span className="hidden sm:inline-block text-xs font-medium text-brand-navy/55 shrink-0 tabular-nums">
                                {chExercises.length} {chExercises.length === 1 ? 'Exercise' : 'Exercises'}
                              </span>
                            </button>

                            <div
                              className={`grid transition-all duration-200 ease-out ${
                                isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                              }`}
                            >
                              <div className="overflow-hidden">
                                <div className="px-5 sm:px-6 pb-5 pt-2 border-t border-brand-gray bg-brand-purple-soft/30">
                                  {chExercises.length === 0 ? (
                                    <p className="text-sm text-brand-navy/60 py-3 pl-2">
                                      No published exercises in this chapter yet.
                                    </p>
                                  ) : (
                                    <ul className="space-y-2 mt-1">
                                      {chExercises.map((ex) => {
                                        const exMaterials = materials.filter(
                                          (m) => m.exercise_id === ex.id
                                        );
                                        const hasPdf = exMaterials.some((m) => m.material_type === 'pdf');
                                        const hasVideo = exMaterials.some((m) => m.material_type === 'youtube');

                                        return (
                                          <li key={ex.id}>
                                            <Link
                                              to={`/exercise/${ex.id}`}
                                              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 rounded-2xl bg-white border border-brand-purple-light/80 hover:border-brand-purple hover:shadow-sm transition-all"
                                            >
                                              <div className="flex items-center gap-3 min-w-0">
                                                <span className="w-8 h-8 rounded-lg bg-brand-purple-soft text-brand-purple flex items-center justify-center shrink-0">
                                                  <FileText className="w-4 h-4" />
                                                </span>
                                                <span className="text-sm font-semibold text-brand-navy group-hover:text-brand-purple transition-colors truncate tabular-nums">
                                                  Exercise {ex.exercise_number}
                                                  {ex.exercise_name ? ` – ${ex.exercise_name}` : ''}
                                                </span>
                                              </div>
                                              <div className="flex items-center gap-3 pl-11 sm:pl-0 text-xs text-brand-navy/55 shrink-0">
                                                {hasPdf && <span className="text-brand-purple font-medium">PDF</span>}
                                                {hasPdf && hasVideo && <span aria-hidden="true">·</span>}
                                                {hasVideo && <span className="text-brand-navy font-medium">Video</span>}
                                                <ArrowRight className="w-4 h-4 text-brand-purple transition-transform group-hover:translate-x-0.5" />
                                              </div>
                                            </Link>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  )}
                                  <div className="mt-3 pt-2 flex justify-end">
                                    <Link
                                      to={`/class/${mathClass.slug}/chapter/${chapter.id}`}
                                      className="text-xs font-medium text-brand-purple hover:text-brand-purple-dark inline-flex items-center gap-1"
                                    >
                                      Open chapter page
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )
              )}

              {activeTab === 'exercises' && (
                exercises.length === 0 ? (
                  <EmptyState
                    title="No exercises published yet"
                    description="Exercises will appear here once added to chapters."
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {exercises.map((ex) => {
                      const ch = chapterMap.get(ex.chapter_id);
                      return (
                        <Link
                          key={ex.id}
                          to={`/exercise/${ex.id}`}
                          className="group bg-white rounded-2xl p-5 border border-brand-gray shadow-sm hover:border-brand-purple/40 hover:shadow-md transition-all flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-brand-navy/55 mb-1 tabular-nums">
                              {ch ? `Chapter ${ch.chapter_number}: ${ch.chapter_name}` : 'Exercise'}
                            </p>
                            <h3 className="text-base font-bold text-brand-navy group-hover:text-brand-purple transition-colors truncate tabular-nums">
                              Exercise {ex.exercise_number}
                              {ex.exercise_name ? ` – ${ex.exercise_name}` : ''}
                            </h3>
                          </div>
                          <ArrowRight className="w-5 h-5 text-brand-purple shrink-0 transition-transform group-hover:translate-x-1" />
                        </Link>
                      );
                    })}
                  </div>
                )
              )}

              {activeTab === 'pdf' && (
                pdfMaterials.length === 0 ? (
                  <EmptyState
                    title="No PDF notes available yet"
                    description="Google Drive PDF notes attached to exercises will appear here."
                  />
                ) : (
                  <div className="space-y-4">
                    {pdfMaterials.map((item) => {
                      const ex = exerciseMap.get(item.exercise_id);
                      const safe = isSafeExternalUrl(item.url);
                      const downloadUrl = getPdfDownloadUrl(item.url);
                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl p-5 border border-brand-gray shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-base font-semibold text-brand-navy truncate">
                                {item.title}
                              </h3>
                              <p className="text-xs text-brand-navy/55 mt-0.5 tabular-nums">
                                {ex ? `Exercise ${ex.exercise_number}${ex.exercise_name ? ` – ${ex.exercise_name}` : ''}` : 'PDF Notes'}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {ex && (
                              <Link
                                to={`/exercise/${ex.id}`}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-xs sm:text-sm font-medium hover:bg-brand-purple-dark"
                              >
                                View PDF
                              </Link>
                            )}
                            {safe && downloadUrl && (
                              <a
                                href={downloadUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple-soft text-brand-purple text-xs sm:text-sm font-medium hover:bg-brand-purple-light"
                              >
                                Open
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              )}

              {activeTab === 'videos' && (
                videoMaterials.length === 0 ? (
                  <EmptyState
                    title="No video lectures available yet"
                    description="YouTube video lessons attached to exercises will appear here."
                  />
                ) : (
                  <div className="space-y-4">
                    {videoMaterials.map((item) => {
                      const ex = exerciseMap.get(item.exercise_id);
                      const safe = isSafeExternalUrl(item.url);
                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl p-5 border border-brand-gray shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-brand-navy text-white flex items-center justify-center shrink-0">
                              <PlayCircle className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-base font-semibold text-brand-navy truncate">
                                {item.title}
                              </h3>
                              <p className="text-xs text-brand-navy/55 mt-0.5 tabular-nums">
                                {ex ? `Exercise ${ex.exercise_number}${ex.exercise_name ? ` – ${ex.exercise_name}` : ''}` : 'Video Lesson'}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {ex && (
                              <Link
                                to={`/exercise/${ex.id}`}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-xs sm:text-sm font-medium hover:bg-brand-purple-dark"
                              >
                                Watch Lesson
                              </Link>
                            )}
                            {safe && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-navy text-white text-xs sm:text-sm font-medium hover:bg-brand-navy-light"
                              >
                                YouTube
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              )}

              <CommentSection title={classTitle} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-xl mx-auto">
      <h3 className="text-lg font-bold text-brand-navy mb-2">{title}</h3>
      <p className="text-sm text-brand-navy/65">{description}</p>
    </div>
  );
}
