import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Minus, Plus, X } from 'lucide-react';
import { Chapter, Exercise } from '../types';

interface ChapterAccordionSidebarProps {
  classTitle: string;
  classSlug: string;
  chapters: Chapter[];
  exercises: Exercise[];
  activeExerciseId?: string;
  defaultExpandedChapterId?: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function ChapterAccordionSidebar({
  classTitle,
  classSlug,
  chapters,
  exercises,
  activeExerciseId,
  defaultExpandedChapterId,
  mobileOpen = false,
  onCloseMobile,
}: ChapterAccordionSidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (defaultExpandedChapterId) {
      initial.add(defaultExpandedChapterId);
    } else if (chapters[0]?.id) {
      initial.add(chapters[0].id);
    }
    return initial;
  });

  useEffect(() => {
    if (defaultExpandedChapterId) {
      setExpandedIds((prev) => {
        if (prev.has(defaultExpandedChapterId)) return prev;
        const next = new Set(prev);
        next.add(defaultExpandedChapterId);
        return next;
      });
    }
  }, [defaultExpandedChapterId]);

  const toggleChapter = (chapterId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) {
        next.delete(chapterId);
      } else {
        next.add(chapterId);
      }
      return next;
    });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 py-4 border-b border-brand-purple-light flex items-center justify-between gap-3 bg-brand-purple-soft/70">
        <Link
          to={`/class/${classSlug}`}
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 min-w-0 group"
        >
          <span className="w-8 h-8 rounded-xl bg-brand-purple text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </span>
          <span className="font-bold text-sm text-brand-navy group-hover:text-brand-purple transition-colors truncate">
            {classTitle}
          </span>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close chapter menu"
            className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center text-brand-navy/70 hover:bg-white cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav
        className="flex-1 overflow-y-auto p-3 space-y-1.5"
        aria-label={`${classTitle} chapters and exercises`}
      >
        {chapters.length === 0 ? (
          <p className="text-xs text-brand-navy/60 px-3 py-4 leading-relaxed">
            No published chapters for this class yet.
          </p>
        ) : (
          chapters.map((chapter) => {
            const isExpanded = expandedIds.has(chapter.id);
            const chExercises = exercises
              .filter((ex) => ex.chapter_id === chapter.id)
              .sort((a, b) => a.sort_order - b.sort_order);

            return (
              <div
                key={chapter.id}
                className={`rounded-2xl border transition-colors ${
                  isExpanded
                    ? 'border-brand-purple/25 bg-brand-purple-soft/40'
                    : 'border-brand-gray bg-white hover:border-brand-purple-light'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleChapter(chapter.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-3 py-3 text-left flex items-start gap-2.5 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isExpanded
                        ? 'bg-brand-purple text-white'
                        : 'bg-brand-purple-light text-brand-purple'
                    }`}
                    aria-hidden="true"
                  >
                    {isExpanded ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold text-brand-purple tabular-nums">
                      Chapter {chapter.chapter_number}
                    </span>
                    <span className="block text-sm font-semibold text-brand-navy leading-snug">
                      {chapter.chapter_name}
                    </span>
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-200 ease-out ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-3 pb-3 pt-1 pl-11 space-y-1">
                      {chExercises.length === 0 ? (
                        <p className="text-xs text-brand-navy/50 py-1.5">
                          No exercises added yet.
                        </p>
                      ) : (
                        chExercises.map((ex) => {
                          const isActive = ex.id === activeExerciseId;
                          return (
                            <Link
                              key={ex.id}
                              to={`/exercise/${ex.id}`}
                              onClick={onCloseMobile}
                              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] ${
                                isActive
                                  ? 'bg-brand-purple text-white shadow-sm'
                                  : 'text-brand-navy/80 hover:bg-white hover:text-brand-purple'
                              }`}
                            >
                              <FileText
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive ? 'text-white' : 'text-brand-purple/75'
                                }`}
                              />
                              <span className="truncate tabular-nums">
                                Exercise {ex.exercise_number}
                                {ex.exercise_name ? ` – ${ex.exercise_name}` : ''}
                              </span>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-80 xl:w-[330px] shrink-0">
        <div className="sticky top-[88px] rounded-3xl border border-brand-purple-light shadow-sm overflow-hidden max-h-[calc(100vh-110px)] flex flex-col bg-white">
          {sidebarContent}
        </div>
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close chapters backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-brand-navy/45 backdrop-blur-[1px] cursor-pointer"
          />
          <aside className="relative z-10 w-[86%] max-w-xs h-full bg-white shadow-2xl flex flex-col overflow-hidden">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
