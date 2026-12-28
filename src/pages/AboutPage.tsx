import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, PlayCircle, Users } from 'lucide-react';
import { SITE_ASSETS } from '../types';

export function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-purple mb-3">
              ABOUT MATH GURU PK
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-brand-navy leading-tight mb-5">
              Making Secondary Mathematics Clear and Approachable
            </h1>
            <p className="text-base sm:text-lg text-brand-navy/70 leading-relaxed max-w-2xl">
              Math Guru PK is built to help Class 9 and Class 10 students move past memorization
              and truly understand every chapter, exercise, formula, and proof step by step.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden shadow-lg border border-white bg-white">
              <img
                src={SITE_ASSETS.heroStudent}
                alt="Student learning mathematics with Math Guru PK"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover block"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="rounded-3xl bg-white border border-brand-gray p-7 shadow-sm">
            <div className="w-11 h-11 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-navy mb-2">Structured Syllabus</h2>
            <p className="text-sm text-brand-navy/70 leading-relaxed">
              Every topic follows a clear path from Class to Chapter, Exercise, Question Solutions,
              PDF Notes, and Video Lessons.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-brand-gray p-7 shadow-sm">
            <div className="w-11 h-11 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mb-4">
              <PlayCircle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-navy mb-2">PDF &amp; Video Support</h2>
            <p className="text-sm text-brand-navy/70 leading-relaxed">
              Students can open organized Google Drive PDF notes for revision alongside clear
              YouTube walkthroughs for visual understanding.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-brand-gray p-7 shadow-sm">
            <div className="w-11 h-11 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-navy mb-2">Student Community</h2>
            <p className="text-sm text-brand-navy/70 leading-relaxed">
              Moderated comment sections on learning pages allow students to ask doubts and help
              each other learn in a respectful space.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-3xl bg-brand-purple-light p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-navy mb-3">
              Learn • Practice • Excel
            </h2>
            <ul className="space-y-2 text-sm text-brand-navy/80">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-purple shrink-0" />
                Free access to organized Class 9 and Class 10 resources
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-purple shrink-0" />
                Mobile-friendly layouts for studying anywhere
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-purple shrink-0" />
                Regularly updated notes and exercise solutions
              </li>
            </ul>
          </div>
          <Link
            to="/class/class-9"
            className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-brand-purple text-white text-sm font-semibold hover:bg-brand-purple-dark transition-colors whitespace-nowrap"
          >
            Start Learning
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
