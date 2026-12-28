import { Mail, MapPin, Phone } from 'lucide-react';
import { CommentSection } from '../components/CommentSection';

export function ContactPage() {
  return (
    <div className="bg-white min-h-[70vh]">
      <section className="bg-brand-purple-soft/80 border-b border-brand-purple-light py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand-purple mb-3">
            CONTACT US
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-navy mb-3">
            Get in Touch With Math Guru PK
          </h1>
          <p className="text-base text-brand-navy/70 max-w-2xl">
            Have a question about a chapter, need help finding notes, or want to suggest a topic?
            Reach us directly or leave a public comment below.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl bg-brand-navy text-white p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-brand-purple-light" />
            </div>
            <h2 className="text-lg font-bold">Email</h2>
            <a
              href="mailto:abaidch932.press@gmail.com"
              className="text-sm text-white/80 hover:text-white transition-colors block break-all"
            >
              abaidch932.press@gmail.com
            </a>
          </div>

          <div className="rounded-3xl bg-brand-purple text-white p-7 space-y-3 shadow-lg shadow-brand-purple/20">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-bold">Phone / WhatsApp</h2>
            <a
              href="tel:+923021847194"
              className="text-sm text-white/90 hover:text-white transition-colors tabular-nums block"
            >
              0302-1847194
            </a>
          </div>

          <div className="rounded-3xl bg-brand-purple-light text-brand-navy p-7 space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-white text-brand-purple flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold">Location</h2>
            <p className="text-sm text-brand-navy/75">Pakistan</p>
          </div>
        </div>

        <CommentSection title="Math Guru PK" />
      </div>
    </div>
  );
}
