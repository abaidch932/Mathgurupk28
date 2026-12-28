import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText, Search } from 'lucide-react';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import { listAllChapters, listAllExercises, listClasses } from '../services/dataService';
import { Chapter, Exercise, MathClass } from '../types';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [input, setInput] = useState(initialQuery);
  const [classes, setClasses] = useState<MathClass[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setInput(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([listClasses(), listAllChapters(), listAllExercises()])
      .then(([cls, ch, ex]) => {
        if (!active) return;
        setClasses(cls);
        setChapters(ch);
        setExercises(ex);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to search right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const chapterMap = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);

  const term = initialQuery.trim().toLowerCase();

  const matchingChapters = useMemo(() => {
    if (!term) return [];
    return chapters.filter(
      (c) =>
        c.chapter_name.toLowerCase().includes(term) ||
        c.chapter_number.toLowerCase().includes(term)
    );
  }, [chapters, term]);

  const matchingExercises = useMemo(() => {
    if (!term) return [];
    return exercises.filter(
      (e) =>
        (e.exercise_name || '').toLowerCase().includes(term) ||
        e.exercise_number.toLowerCase().includes(term)
    );
  }, [exercises, term]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = input.trim();
    if (!clean) return;
    setSearchParams({ q: clean });
  };

  return (
    <div className="bg-white min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-brand-navy mb-2">Search Lessons</h1>
        <p className="text-sm text-brand-navy/65 mb-6">
          Find published chapters and exercises across Class 9 and Class 10 Mathematics.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mb-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-brand-navy/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search e.g. Matrices, Real Numbers, 1.1..."
              className="w-full h-12 pl-11 pr-4 rounded-2xl bg-brand-gray text-sm text-brand-navy placeholder:text-brand-navy/45 focus:outline-none focus:ring-2 focus:ring-brand-purple"
            />
          </div>
          <button
            type="submit"
            className="h-12 px-7 rounded-2xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors cursor-pointer whitespace-nowrap"
          >
            Search
          </button>
        </form>

        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 border border-red-200 text-red-700 px-5 py-4 text-sm" role="alert">
            {error}
          </div>
        )}

        {!term ? (
          <div className="bg-brand-purple-soft rounded-3xl p-8 text-center">
            <p className="text-sm text-brand-navy/70">
              Type a chapter name, exercise number, or math topic to search.
            </p>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 rounded-2xl bg-brand-gray animate-pulse" />
            ))}
          </div>
        ) : matchingChapters.length === 0 && matchingExercises.length === 0 ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center">
            <p className="text-base font-semibold text-brand-navy mb-1">
              No results for &ldquo;{initialQuery}&rdquo;
            </p>
            <p className="text-sm text-brand-navy/65">
              Try a different keyword or browse Class 9 and Class 10 directly.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {matchingChapters.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-brand-navy mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-brand-purple" />
                  Chapters ({matchingChapters.length})
                </h2>
                <div className="space-y-3">
                  {matchingChapters.map((ch) => {
                    const cls = classMap.get(ch.class_id);
                    return (
                      <Link
                        key={ch.id}
                        to={`/class/${cls?.slug || 'class-9'}/chapter/${ch.id}`}
                        className="group flex items-center justify-between gap-4 p-5 rounded-2xl border border-brand-gray hover:border-brand-purple/40 hover:shadow-sm transition-all"
                      >
                        <div>
                          <p className="text-xs text-brand-purple font-medium tabular-nums">
                            {cls?.name || 'Mathematics'} · Chapter {ch.chapter_number}
                          </p>
                          <h3 className="text-base font-bold text-brand-navy group-hover:text-brand-purple">
                            {ch.chapter_name}
                          </h3>
                        </div>
                        <ArrowRight className="w-4 h-4 text-brand-purple shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {matchingExercises.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-brand-navy mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-purple" />
                  Exercises ({matchingExercises.length})
                </h2>
                <div className="space-y-3">
                  {matchingExercises.map((ex) => {
                    const ch = chapterMap.get(ex.chapter_id);
                    const cls = ch ? classMap.get(ch.class_id) : undefined;
                    return (
                      <Link
                        key={ex.id}
                        to={`/exercise/${ex.id}`}
                        className="group flex items-center justify-between gap-4 p-5 rounded-2xl border border-brand-gray hover:border-brand-purple/40 hover:shadow-sm transition-all"
                      >
                        <div>
                          <p className="text-xs text-brand-purple font-medium tabular-nums">
                            {cls?.name || 'Mathematics'}
                            {ch ? ` · Chapter ${ch.chapter_number}` : ''} · Exercise {ex.exercise_number}
                          </p>
                          <h3 className="text-base font-bold text-brand-navy group-hover:text-brand-purple">
                            {ex.exercise_name || `Exercise ${ex.exercise_number}`}
                          </h3>
                        </div>
                        <ArrowRight className="w-4 h-4 text-brand-purple shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
