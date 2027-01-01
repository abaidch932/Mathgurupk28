import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  List,
  PlayCircle,
} from 'lucide-react';
import { ChapterAccordionSidebar } from '../components/ChapterAccordionSidebar';
import { CommentSection } from '../components/CommentSection';
import { getPdfDownloadUrl, getPdfEmbedUrl, getYouTubeEmbedUrl } from '../lib/mediaEmbed';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import {
  getChapterById,
  getExerciseById,
  listChaptersByClass,
  listClasses,
  listExercisesByChapterIds,
  listMaterialsByExercise,
} from '../services/dataService';
import { Chapter, Exercise, isSafeExternalUrl, MathClass, StudyMaterial } from '../types';

export function ExercisePage() {
  const { exerciseId = '' } = useParams();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [mathClass, setMathClass] = useState<MathClass | null>(null);
  const [classChapters, setClassChapters] = useState<Chapter[]>([]);
  const [classExercises, setClassExercises] = useState<Exercise[]>([]);
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [selectedPdfId, setSelectedPdfId] = useState<string>('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setExercise(null);
    setChapter(null);
    setMaterials([]);
    setSelectedPdfId('');

    if (!isSupabaseConfigured) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const ex = await getExerciseById(exerciseId);
        if (!active) return;
        setExercise(ex);
        if (!ex) {
          setChapter(null);
          setMathClass(null);
          setClassChapters([]);
          setClassExercises([]);
          setMaterials([]);
          setSelectedPdfId('');
          return;
        }
        const [ch, allClasses, mats] = await Promise.all([
          getChapterById(ex.chapter_id),
          listClasses(),
          listMaterialsByExercise(ex.id),
        ]);
        if (!active) return;
        setChapter(ch);
        const cls = ch ? allClasses.find((c) => c.id === ch.class_id) || null : null;
        setMathClass(cls);

        if (cls) {
          const chList = await listChaptersByClass(cls.id);
          if (!active) return;
          setClassChapters(chList);
          const exList = await listExercisesByChapterIds(chList.map((c) => c.id));
          if (!active) return;
          setClassExercises(exList);
        } else {
          setClassChapters([]);
          setClassExercises([]);
        }

        // Strictly scope materials to this exact exercise_id
        const scopedMaterials = mats.filter((m) => m.exercise_id === ex.id);
        setMaterials(scopedMaterials);
        const firstPdf = scopedMaterials.find(
          (m) => String(m.material_type || '').toLowerCase() === 'pdf' && isSafeExternalUrl(m.url)
        );
        setSelectedPdfId(firstPdf?.id || '');
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load this exercise right now.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [exerciseId]);

  const pdfNotes = materials.filter(
    (m) => String(m.material_type || '').toLowerCase() === 'pdf' && isSafeExternalUrl(m.url)
  );
  const youtubeVideos = materials.filter(
    (m) => String(m.material_type || '').toLowerCase() === 'youtube' && isSafeExternalUrl(m.url)
  );

  const activePdf = pdfNotes.find((p) => p.id === selectedPdfId) || pdfNotes[0] || null;
  const activePdfEmbedUrl = activePdf ? getPdfEmbedUrl(activePdf.url) : null;
  const activePdfDownloadUrl = activePdf ? getPdfDownloadUrl(activePdf.url) : null;

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <nav className="flex flex-wrap items-center gap-1.5 text-xs text-brand-navy/60" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-brand-purple transition-colors">Home</Link>
              {mathClass && (
                <>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <Link to={`/class/${mathClass.slug}`} className="hover:text-brand-purple transition-colors">
                    {mathClass.name}
                  </Link>
                </>
              )}
              {mathClass && chapter && (
                <>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <Link
                    to={`/class/${mathClass.slug}/chapter/${chapter.id}`}
                    className="hover:text-brand-purple transition-colors"
                  >
                    Chapter {chapter.chapter_number}
                  </Link>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-brand-navy font-medium tabular-nums">
                {exercise ? `Exercise ${exercise.exercise_number}` : 'Exercise'}
              </span>
            </nav>

            {mathClass && classChapters.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-navy text-white text-xs font-semibold cursor-pointer"
              >
                <List className="w-4 h-4" />
                Chapters &amp; Exercises
              </button>
            )}
          </div>

          {loading ? (
            <div className="h-20 max-w-xl rounded-2xl bg-white/70 animate-pulse" />
          ) : exercise ? (
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-purple mb-1.5 tabular-nums">
                {mathClass ? `${mathClass.name.toUpperCase()} MATHEMATICS` : 'MATHEMATICS'}
                {chapter ? ` · CHAPTER ${chapter.chapter_number}: ${chapter.chapter_name.toUpperCase()}` : ''}
              </p>
              <h1 className="text-2xl sm:text-4xl font-bold text-brand-navy tabular-nums">
                Exercise {exercise.exercise_number}
                {exercise.exercise_name ? ` – ${exercise.exercise_name}` : ''}
              </h1>
            </div>
          ) : (
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-navy">Exercise Not Found</h1>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex gap-8">
            <div className="hidden lg:block w-80 h-[480px] rounded-3xl bg-brand-gray animate-pulse shrink-0" />
            <div className="flex-1 h-[520px] rounded-3xl bg-brand-gray animate-pulse" />
          </div>
        ) : !exercise ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-xl mx-auto">
            <p className="text-sm text-brand-navy/70 mb-5">
              This exercise could not be found. It may be unpublished or removed.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-purple text-white text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="flex items-start gap-8">
            <ChapterAccordionSidebar
              classTitle={mathClass ? `${mathClass.name} Mathematics` : 'Chapters'}
              classSlug={mathClass?.slug || 'class-9'}
              chapters={classChapters}
              exercises={classExercises}
              activeExerciseId={exercise.id}
              defaultExpandedChapterId={exercise.chapter_id}
              mobileOpen={mobileDrawerOpen}
              onCloseMobile={() => setMobileDrawerOpen(false)}
            />

            <div className="flex-1 min-w-0 space-y-10">
              {/* Embedded PDF Study Material Viewer */}
              {pdfNotes.length > 0 && activePdf && (
                <section aria-labelledby="pdf-notes-heading" className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-brand-purple-light text-brand-purple flex items-center justify-center shrink-0">
                        <FileText className="w-4.5 h-4.5" />
                      </span>
                      <h2 id="pdf-notes-heading" className="text-xl font-bold text-brand-navy">
                        PDF Study Material
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {activePdfDownloadUrl && (
                        <a
                          href={activePdfDownloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-xs sm:text-sm font-semibold hover:bg-brand-purple-dark transition-colors whitespace-nowrap"
                        >
                          <Download className="w-4 h-4" />
                          Download PDF
                        </a>
                      )}
                      <a
                        href={activePdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple-soft text-brand-purple text-xs sm:text-sm font-semibold hover:bg-brand-purple-light transition-colors whitespace-nowrap"
                      >
                        Open in New Tab
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {pdfNotes.length > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {pdfNotes.map((pdf) => {
                        const isSelected = pdf.id === activePdf.id;
                        return (
                          <button
                            key={pdf.id}
                            type="button"
                            onClick={() => setSelectedPdfId(pdf.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-brand-navy text-white shadow-sm'
                                : 'bg-brand-gray text-brand-navy/80 hover:bg-brand-purple-light hover:text-brand-purple'
                            }`}
                          >
                            {pdf.title}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="rounded-3xl border border-brand-purple-light overflow-hidden bg-brand-gray shadow-sm">
                    <div className="px-4 sm:px-5 py-3 bg-white border-b border-brand-gray flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-brand-navy truncate">
                        {activePdf.title}
                      </span>
                      <a
                        href={activePdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-brand-purple hover:underline shrink-0"
                      >
                        Full Screen
                      </a>
                    </div>

                    {activePdfEmbedUrl ? (
                      <div className="w-full h-[520px] sm:h-[680px] lg:h-[740px] bg-white">
                        <iframe
                          key={activePdf.id}
                          src={activePdfEmbedUrl}
                          title={activePdf.title}
                          loading="lazy"
                          allow="autoplay; fullscreen"
                          className="w-full h-full border-0 block"
                        />
                      </div>
                    ) : (
                      <div className="p-8 sm:p-10 bg-white text-center space-y-4">
                        <FileText className="w-10 h-10 text-brand-purple mx-auto" />
                        <p className="text-sm text-brand-navy/75 max-w-md mx-auto">
                          This document link cannot be embedded directly. Click below to view it in a new tab.
                        </p>
                        <a
                          href={activePdf.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors"
                        >
                          View PDF
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Embedded YouTube Video Lesson(s) */}
              {youtubeVideos.length > 0 && (
                <section aria-labelledby="video-lesson-heading" className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-brand-navy text-white flex items-center justify-center shrink-0">
                      <PlayCircle className="w-4.5 h-4.5" />
                    </span>
                    <h2 id="video-lesson-heading" className="text-xl font-bold text-brand-navy">
                      {youtubeVideos.length === 1 ? 'Video Lesson' : 'Video Lessons'}
                    </h2>
                  </div>

                  <div className="space-y-6">
                    {youtubeVideos.map((vid) => {
                      const embedUrl = getYouTubeEmbedUrl(vid.url);
                      return (
                        <div
                          key={vid.id}
                          className="rounded-3xl border border-brand-gray overflow-hidden bg-white shadow-sm"
                        >
                          {embedUrl && (
                            <div className="aspect-video w-full bg-brand-navy">
                              <iframe
                                src={embedUrl}
                                title={vid.title}
                                loading="lazy"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full h-full border-0 block"
                              />
                            </div>
                          )}
                          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <h3 className="text-base font-bold text-brand-navy">{vid.title}</h3>
                            <a
                              href={vid.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-navy text-white text-xs sm:text-sm font-semibold hover:bg-brand-navy-light transition-colors whitespace-nowrap shrink-0"
                            >
                              Open on YouTube
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {pdfNotes.length === 0 && youtubeVideos.length === 0 && (
                <div className="bg-brand-purple-soft rounded-3xl p-8 sm:p-10 text-center">
                  <FileText className="w-10 h-10 text-brand-purple mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-brand-navy mb-2">
                    No study materials published yet
                  </h2>
                  <p className="text-sm text-brand-navy/70 max-w-md mx-auto">
                    PDF notes and video lessons for Exercise {exercise.exercise_number} will appear here once added in the admin panel.
                  </p>
                </div>
              )}

              <CommentSection
                title={`Exercise ${exercise.exercise_number}${exercise.exercise_name ? ` – ${exercise.exercise_name}` : ''}`}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
