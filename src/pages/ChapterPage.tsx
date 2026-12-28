import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, FileText } from 'lucide-react';
import { CommentSection } from '../components/CommentSection';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import { getChapterById, getClassBySlug, listExercisesByChapter } from '../services/dataService';
import { Chapter, Exercise, MathClass } from '../types';

export function ChapterPage() {
  const { slug = 'class-9', chapterId = '' } = useParams();
  const [mathClass, setMathClass] = useState<MathClass | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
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
        const [cls, ch, exList] = await Promise.all([
          getClassBySlug(slug),
          getChapterById(chapterId),
          listExercisesByChapter(chapterId),
        ]);
        if (!active) return;
        if (!cls || !ch || ch.class_id !== cls.id) {
          setMathClass(cls);
          setChapter(null);
          setExercises([]);
          return;
        }
        setMathClass(cls);
        setChapter(ch);
        setExercises(exList);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load this chapter right now.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [slug, chapterId]);

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-brand-navy/60 mb-5" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-purple transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/class/${slug}`} className="hover:text-brand-purple transition-colors">
              {mathClass?.name || slug.replace(/-/g, ' ')}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-brand-navy font-medium">
              {chapter ? `Chapter ${chapter.chapter_number}` : 'Chapter'}
            </span>
          </nav>

          {loading ? (
            <div className="h-24 max-w-xl rounded-2xl bg-white/70 animate-pulse" />
          ) : chapter ? (
            <>
              <p className="text-xs font-semibold tracking-[0.16em] text-brand-purple mb-2 tabular-nums">
                CHAPTER {chapter.chapter_number}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-brand-navy">
                {chapter.chapter_name}
              </h1>
            </>
          ) : (
            <h1 className="text-3xl font-bold text-brand-navy">Chapter Not Found</h1>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          to={`/class/${slug}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-purple hover:text-brand-purple-dark mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {mathClass ? `${mathClass.name} Mathematics` : 'Class Chapters'}
        </Link>

        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 rounded-2xl bg-brand-gray animate-pulse" />
            ))}
          </div>
        ) : !chapter ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-xl mx-auto">
            <p className="text-sm text-brand-navy/70">
              This chapter may be unpublished or removed.
            </p>
          </div>
        ) : exercises.length === 0 ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-xl mx-auto">
            <FileText className="w-10 h-10 text-brand-purple mx-auto mb-3" />
            <h2 className="text-lg font-bold text-brand-navy mb-2">No exercises yet</h2>
            <p className="text-sm text-brand-navy/65">
              Exercises added from the admin panel will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {exercises.map((ex) => (
              <Link
                key={ex.id}
                to={`/exercise/${ex.id}`}
                className="group bg-white rounded-3xl p-6 border border-brand-gray shadow-sm hover:border-brand-purple/40 hover:shadow-md transition-all flex flex-col"
              >
                <p className="text-xs font-semibold text-brand-purple mb-1.5 tabular-nums">
                  Exercise {ex.exercise_number}
                </p>
                <h2 className="text-lg font-bold text-brand-navy group-hover:text-brand-purple transition-colors mb-5">
                  {ex.exercise_name || `Exercise ${ex.exercise_number}`}
                </h2>
                <div className="flex items-center justify-between text-sm font-medium text-brand-purple pt-3 border-t border-brand-gray mt-auto">
                  <span>Open PDF &amp; Video</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}

        {chapter && (
          <CommentSection title={`Chapter ${chapter.chapter_number}: ${chapter.chapter_name}`} />
        )}
      </div>
    </div>
  );
}
