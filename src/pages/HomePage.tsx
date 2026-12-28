import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked, BookOpen, Calculator, PlayCircle } from 'lucide-react';
import { ScientificCalculatorModal } from '../components/ScientificCalculatorModal';
import { isSupabaseConfigured } from '../lib/supabase';
import { listClasses } from '../services/dataService';
import { MathClass, SITE_ASSETS } from '../types';

const FALLBACK_CLASSES: Array<{
  slug: string;
  title: string;
  description: string;
  image: string;
}> = [
  {
    slug: 'class-9',
    title: 'Class 9 Mathematics',
    description:
      'Complete chapter-wise and exercise-wise solutions, matrices, logarithms, algebra, and geometry resources.',
    image: SITE_ASSETS.class9Card,
  },
  {
    slug: 'class-10',
    title: 'Class 10 Mathematics',
    description:
      'Step-by-step explanations for quadratic equations, variations, statistics, and trigonometry for board prep.',
    image: SITE_ASSETS.class10Card,
  },
];

export function HomePage() {
  const [classes, setClasses] = useState<MathClass[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    listClasses()
      .then((rows) => {
        if (active) setClasses(rows);
      })
      .catch(() => {
        if (active) setClasses([]);
      });
    return () => {
      active = false;
    };
  }, []);

  // Show ONLY two primary class cards on the homepage (Class 9 & Class 10)
  const displayCards = FALLBACK_CLASSES.map((def) => {
    const match = classes.find((c) => c.slug === def.slug);
    return {
      slug: def.slug,
      title: match ? `${match.name} Mathematics` : def.title,
      description: def.description,
      image: def.image,
    };
  });

  const scrollToClasses = () => {
    const el = document.getElementById('select-your-class');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-purple-soft/60 via-white to-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-purple-light/60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-10 -left-20 w-56 h-56 rounded-full bg-brand-purple-soft"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 text-center lg:text-left">
              <p className="text-xs font-semibold tracking-[0.18em] text-brand-purple mb-4">
                MATH EDUCATION
              </p>
              <h1 className="text-[clamp(2.25rem,4.4vw,3.65rem)] font-bold leading-[1.12] tracking-tight text-brand-navy mb-5">
                Learn Mathematics The{' '}
                <span className="text-brand-purple">Easy Way</span>
              </h1>
              <p className="text-base sm:text-[17px] text-brand-navy/70 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                Explore chapter-wise mathematics solutions, exercise-wise explanations, easy
                methods and step-by-step learning resources for Class 9 and Class 10 students.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button
                  type="button"
                  onClick={scrollToClasses}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-brand-purple text-white text-base font-semibold shadow-lg shadow-brand-purple/25 hover:bg-brand-purple-dark transition-all duration-150 cursor-pointer whitespace-nowrap"
                >
                  Explore Classes
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg lg:max-w-xl">
                <div
                  className="absolute inset-4 rounded-[36px] bg-brand-purple-light/55 -rotate-2"
                  aria-hidden="true"
                />
                <div className="relative rounded-[32px] overflow-hidden bg-white shadow-xl shadow-brand-purple/10 border border-brand-purple-light/70">
                  {heroImgFailed ? (
                    <div className="aspect-[4/3] w-full bg-gradient-to-br from-brand-purple-light via-brand-purple-soft to-white flex flex-col items-center justify-center p-8 text-center">
                      <Calculator className="w-16 h-16 text-brand-purple mb-4" />
                      <p className="text-lg font-semibold text-brand-navy">Math Guru PK</p>
                      <p className="text-sm text-brand-navy/65 mt-1">Learn • Practice • Excel</p>
                    </div>
                  ) : (
                    <img
                      src={SITE_ASSETS.heroStudent}
                      alt="Student studying mathematics with notebook, textbook, calculator, and formulas"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full aspect-[4/3] object-cover block"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Feature Cards */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-8 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-lg shadow-brand-navy/5 border border-brand-gray flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mb-5">
              <Calculator className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-brand-navy mb-2.5">
              Easy Mathematics Solutions
            </h2>
            <p className="text-sm sm:text-[15px] text-brand-navy/70 leading-relaxed flex-1">
              Understand difficult mathematical questions through simple explanations.
            </p>
            <div className="mt-5 pt-4 border-t border-brand-gray">
              <button
                type="button"
                onClick={() => setCalcOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors shadow-sm shadow-brand-purple/20 cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                Scientific Calculator
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-purple to-brand-purple-dark text-white rounded-3xl p-7 sm:p-8 shadow-xl shadow-brand-purple/25 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-white/18 text-white flex items-center justify-center mb-5">
              <BookMarked className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2.5">Smart Syllabus</h2>
            <p className="text-sm sm:text-[15px] text-white/88 leading-relaxed flex-1">
              Access Smart Syllabus PDFs, important questions, guess papers, and exam notes.
            </p>
            <div className="mt-5 pt-4 border-t border-white/20">
              <Link
                to="/smart-syllabus"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-purple text-sm font-semibold hover:bg-brand-purple-soft transition-colors shadow-sm"
              >
                Open Smart Syllabus
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-lg shadow-brand-navy/5 border border-brand-gray flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mb-5">
              <PlayCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-brand-navy mb-2.5">Free Study Resources</h2>
            <p className="text-sm sm:text-[15px] text-brand-navy/70 leading-relaxed">
              Access mathematics notes, PDF materials and video lectures.
            </p>
          </div>
        </div>
      </section>

      {/* Select Your Class Section */}
      <section
        id="select-your-class"
        className="bg-brand-gray/55 py-16 sm:py-24 scroll-mt-[72px]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-purple mb-3">
              STRUCTURED CURRICULUM
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-navy mb-3">
              Select Your Class
            </h2>
            <p className="text-base text-brand-navy/70 leading-relaxed">
              Choose your class to browse chapters, exercises, PDF notes, and video lessons.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {displayCards.map((card) => (
              <ClassShowcaseCard
                key={card.slug}
                slug={card.slug}
                title={card.title}
                description={card.description}
                image={card.image}
              />
            ))}
          </div>
        </div>
      </section>

      <ScientificCalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  );
}

function ClassShowcaseCard({
  slug,
  title,
  description,
  image,
}: {
  slug: string;
  title: string;
  description: string;
  image: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="bg-brand-purple-light rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 flex flex-col">
      <div className="aspect-[4/3] w-full overflow-hidden bg-brand-purple-light">
        {imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-brand-purple p-6">
            <BookOpen className="w-14 h-14 mb-3" />
            <span className="text-base font-semibold text-brand-navy">{title}</span>
          </div>
        ) : (
          <img
            src={image}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover block"
          />
        )}
      </div>

      <div className="p-7 sm:p-8 flex flex-col flex-1 bg-brand-purple-light">
        <h3 className="text-2xl font-bold text-brand-navy mb-2.5">{title}</h3>
        <p className="text-sm sm:text-[15px] text-brand-navy/75 leading-relaxed mb-6 flex-1">
          {description}
        </p>
        <div>
          <Link
            to={`/class/${slug}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors shadow-md shadow-brand-purple/20 whitespace-nowrap"
          >
            Explore Chapters
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
