import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookMarked,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  List,
  Minus,
  PlayCircle,
  Plus,
  X,
} from 'lucide-react';
import { getPdfDownloadUrl, getPdfEmbedUrl, getYouTubeEmbedUrl } from '../lib/mediaEmbed';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import { listAllSmartItems, listSmartSections } from '../services/dataService';
import { isSafeExternalUrl, SmartClassLabel, SmartItem, SmartSection } from '../types';

export function SmartSyllabusPage() {
  const [sections, setSections] = useState<SmartSection[]>([]);
  const [items, setItems] = useState<SmartItem[]>([]);
  const [classFilter, setClassFilter] = useState<SmartClassLabel>('All');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedItemId, setSelectedItemId] = useState('');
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

    Promise.all([listSmartSections(), listAllSmartItems()])
      .then(([secRows, itemRows]) => {
        if (!active) return;
        setSections(secRows);
        setItems(itemRows);
        if (secRows[0]?.id) {
          setExpandedIds(new Set([secRows[0].id]));
        }
        const firstSafe = itemRows.find((i) => isSafeExternalUrl(i.url));
        if (firstSafe) {
          setSelectedItemId(firstSafe.id);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load Smart Syllabus right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleSections = useMemo(() => {
    if (classFilter === 'All') return sections;
    return sections.filter((s) => s.class_label === classFilter || s.class_label === 'All');
  }, [sections, classFilter]);

  const itemsBySection = useMemo(() => {
    const map = new Map<string, SmartItem[]>();
    for (const item of items) {
      const list = map.get(item.section_id) || [];
      list.push(item);
      map.set(item.section_id, list);
    }
    return map;
  }, [items]);

  const activeItem = useMemo(() => {
    const visibleSectionIds = new Set(visibleSections.map((s) => s.id));
    const current = items.find((i) => i.id === selectedItemId && visibleSectionIds.has(i.section_id));
    if (current) return current;
    for (const sec of visibleSections) {
      const secItems = itemsBySection.get(sec.id) || [];
      const first = secItems.find((i) => isSafeExternalUrl(i.url));
      if (first) return first;
    }
    return null;
  }, [items, itemsBySection, selectedItemId, visibleSections]);

  const activeSection = activeItem ? sections.find((s) => s.id === activeItem.section_id) || null : null;

  const toggleSection = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectItem = (item: SmartItem) => {
    setSelectedItemId(item.id);
    setExpandedIds((prev) => {
      if (prev.has(item.section_id)) return prev;
      const next = new Set(prev);
      next.add(item.section_id);
      return next;
    });
    setMobileDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-5 py-4 border-b border-brand-purple-light flex items-center justify-between gap-3 bg-brand-purple-soft/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-brand-purple text-white flex items-center justify-center shrink-0">
            <BookMarked className="w-4 h-4" />
          </span>
          <span className="font-bold text-sm text-brand-navy truncate">Smart Syllabus</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          aria-label="Close sections menu"
          className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center text-brand-navy/70 hover:bg-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-2" aria-label="Smart Syllabus sections">
        {visibleSections.length === 0 ? (
          <p className="text-xs text-brand-navy/60 px-3 py-4 leading-relaxed">
            No sections published for this filter yet.
          </p>
        ) : (
          visibleSections.map((sec) => {
            const isExpanded = expandedIds.has(sec.id);
            const secItems = itemsBySection.get(sec.id) || [];
            return (
              <div
                key={sec.id}
                className={`rounded-2xl border transition-colors ${
                  isExpanded
                    ? 'border-brand-purple/25 bg-brand-purple-soft/40'
                    : 'border-brand-gray bg-white hover:border-brand-purple-light'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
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
                    <span className="block text-[11px] font-semibold text-brand-purple">
                      {sec.class_label === 'All' ? 'Class 9 & 10' : sec.class_label}
                    </span>
                    <span className="block text-sm font-semibold text-brand-navy leading-snug">
                      {sec.title}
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
                      {secItems.length === 0 ? (
                        <p className="text-xs text-brand-navy/50 py-1.5">
                          No PDFs or videos added yet.
                        </p>
                      ) : (
                        secItems.map((item) => {
                          const isActive = activeItem?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectItem(item)}
                              className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer ${
                                isActive
                                  ? 'bg-brand-purple text-white shadow-sm'
                                  : 'text-brand-navy/80 hover:bg-white hover:text-brand-purple'
                              }`}
                            >
                              {item.material_type === 'pdf' ? (
                                <FileText
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isActive ? 'text-white' : 'text-brand-purple/80'
                                  }`}
                                />
                              ) : (
                                <PlayCircle
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isActive ? 'text-white' : 'text-brand-navy/75'
                                  }`}
                                />
                              )}
                              <span className="truncate">{item.title}</span>
                            </button>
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

  const activePdfEmbedUrl =
    activeItem && activeItem.material_type === 'pdf' ? getPdfEmbedUrl(activeItem.url) : null;
  const activePdfDownloadUrl =
    activeItem && activeItem.material_type === 'pdf' ? getPdfDownloadUrl(activeItem.url) : null;
  const activeYouTubeEmbedUrl =
    activeItem && activeItem.material_type === 'youtube' ? getYouTubeEmbedUrl(activeItem.url) : null;

  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-9 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-brand-navy/60 mb-4" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-purple transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-brand-navy font-medium">Smart Syllabus</span>
          </nav>

          <p className="text-xs font-semibold tracking-[0.16em] text-brand-purple mb-2">
            SPECIAL BOARD RESOURCES
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-navy mb-3">
            Smart Syllabus &amp; Important Questions
          </h1>
          <p className="text-base text-brand-navy/70 leading-relaxed max-w-2xl">
            Browse dedicated Smart Syllabus PDFs, important questions, guess papers, and special
            exam preparation sections curated separately from regular chapters.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white shadow-sm border border-brand-purple-light/80">
              {(['All', 'Class 9', 'Class 10'] as SmartClassLabel[]).map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setClassFilter(label)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    classFilter === label
                      ? 'bg-brand-purple text-white shadow-sm'
                      : 'text-brand-navy/75 hover:bg-brand-purple-soft hover:text-brand-purple'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {visibleSections.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-navy text-white text-sm font-medium shadow-sm cursor-pointer"
              >
                <List className="w-4 h-4" />
                Sections Menu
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
            <div className="flex-1 h-[480px] rounded-3xl bg-brand-gray animate-pulse" />
          </div>
        ) : visibleSections.length === 0 ? (
          <div className="bg-brand-purple-soft rounded-3xl p-10 text-center max-w-2xl mx-auto">
            <BookMarked className="w-12 h-12 text-brand-purple mx-auto mb-3" />
            <h2 className="text-xl font-bold text-brand-navy mb-2">
              No Smart Syllabus sections published yet
            </h2>
            <p className="text-sm text-brand-navy/70 mb-6">
              Custom sections and PDFs added from the Admin Panel → Smart Syllabus will appear here only.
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
            {/* Desktop Sticky Sidebar */}
            <aside className="hidden lg:block w-80 xl:w-[330px] shrink-0">
              <div className="sticky top-[88px] rounded-3xl border border-brand-purple-light shadow-sm overflow-hidden max-h-[calc(100vh-110px)] flex flex-col bg-white">
                {sidebarContent}
              </div>
            </aside>

            {/* Mobile Drawer */}
            {mobileDrawerOpen && (
              <div className="lg:hidden fixed inset-0 z-50 flex">
                <button
                  type="button"
                  aria-label="Close sections backdrop"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="fixed inset-0 bg-brand-navy/45 backdrop-blur-[1px] cursor-pointer"
                />
                <aside className="relative z-10 w-[86%] max-w-xs h-full bg-white shadow-2xl flex flex-col overflow-hidden">
                  {sidebarContent}
                </aside>
              </div>
            )}

            {/* Main Viewer Area */}
            <div className="flex-1 min-w-0 space-y-6">
              {activeItem && activeSection ? (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-brand-purple mb-1">
                        {activeSection.title} ·{' '}
                        {activeSection.class_label === 'All'
                          ? 'Class 9 & 10'
                          : activeSection.class_label}
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold text-brand-navy">
                        {activeItem.title}
                      </h2>
                      {activeSection.description && (
                        <p className="text-sm text-brand-navy/65 mt-1">
                          {activeSection.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {activeItem.material_type === 'pdf' && activePdfDownloadUrl && (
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
                      {isSafeExternalUrl(activeItem.url) && (
                        <a
                          href={activeItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple-soft text-brand-purple text-xs sm:text-sm font-semibold hover:bg-brand-purple-light transition-colors whitespace-nowrap"
                        >
                          {activeItem.material_type === 'pdf' ? 'Open in New Tab' : 'Open on YouTube'}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {activeItem.material_type === 'pdf' ? (
                    <div className="rounded-3xl border border-brand-purple-light overflow-hidden bg-brand-gray shadow-sm">
                      {activePdfEmbedUrl ? (
                        <div className="w-full h-[520px] sm:h-[680px] lg:h-[740px] bg-white">
                          <iframe
                            key={activeItem.id}
                            src={activePdfEmbedUrl}
                            title={activeItem.title}
                            loading="lazy"
                            allow="autoplay; fullscreen"
                            className="w-full h-full border-0 block"
                          />
                        </div>
                      ) : (
                        <div className="p-8 sm:p-10 bg-white text-center space-y-4">
                          <FileText className="w-10 h-10 text-brand-purple mx-auto" />
                          <p className="text-sm text-brand-navy/75 max-w-md mx-auto">
                            This document link cannot be previewed inline. Click below to open or download it in a new tab.
                          </p>
                          <a
                            href={activeItem.url}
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
                  ) : (
                    <div className="rounded-3xl border border-brand-gray overflow-hidden bg-white shadow-sm">
                      {activeYouTubeEmbedUrl ? (
                        <div className="aspect-video w-full bg-brand-navy">
                          <iframe
                            key={activeItem.id}
                            src={activeYouTubeEmbedUrl}
                            title={activeItem.title}
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="w-full h-full border-0 block"
                          />
                        </div>
                      ) : (
                        <div className="p-8 sm:p-10 text-center space-y-4">
                          <PlayCircle className="w-10 h-10 text-brand-navy mx-auto" />
                          <p className="text-sm text-brand-navy/75 max-w-md mx-auto">
                            Open this video link in a new tab to watch it.
                          </p>
                          <a
                            href={activeItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-navy text-white text-sm font-semibold"
                          >
                            Open Video
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-brand-purple-soft rounded-3xl p-8 sm:p-10 text-center">
                  <FileText className="w-10 h-10 text-brand-purple mx-auto mb-3" />
                  <h2 className="text-lg font-bold text-brand-navy mb-2">
                    Select a PDF or Video from the left menu
                  </h2>
                  <p className="text-sm text-brand-navy/70 max-w-md mx-auto">
                    Expand any Smart Syllabus section to open its attached study materials.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
