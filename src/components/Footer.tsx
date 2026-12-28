import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from './Logo';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
        <path d="M13.5 9H16V6h-2.5C10.9 6 9.5 7.5 9.5 10v2H7v3h2.5v6h3v-6H15l.5-3h-3v-1.8c0-.8.3-1.2 1-1.2Z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.8" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
        <path d="M21.2 7.2a2.7 2.7 0 0 0-1.9-1.9C17.6 4.8 12 4.8 12 4.8s-5.6 0-7.3.5a2.7 2.7 0 0 0-1.9 1.9C2.3 9 2.3 12 2.3 12s0 3 .5 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.3.5 7.3.5s5.6 0 7.3-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.8.5-4.8.5-4.8s0-3-.5-4.8ZM10 15V9l5.2 3L10 15Z" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp',
    href: 'https://wa.me/',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
        <path d="M12 3a8.8 8.8 0 0 0-7.6 13.3L3 21l4.9-1.3A8.8 8.8 0 1 0 12 3Zm4.9 12.5c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1a14 14 0 0 1-1.5-.6 11.4 11.4 0 0 1-4.1-3.6c-.3-.4-1-1.4-1-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.7 1.8c.1.2.1.3 0 .5l-.3.4-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.8 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.2.1.4.2.5.3.1.2.1.7-.1 1.3Z" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="bg-brand-navy text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">
          {/* Column 1: Brand */}
          <div className="lg:pr-4">
            <Link to="/" className="inline-block mb-4">
              <Logo variant="light" showTagline />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed mb-5">
              Helping Class 9 and Class 10 students master mathematics with clear chapter-wise
              solutions, PDF notes, and video lessons.
            </p>
            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  className="w-9 h-9 rounded-xl bg-white/10 text-white hover:bg-brand-purple transition-colors flex items-center justify-center"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/class/class-9" className="hover:text-white transition-colors">
                  Class 9
                </Link>
              </li>
              <li>
                <Link to="/class/class-10" className="hover:text-white transition-colors">
                  Class 10
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Class 9 Mathematics */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Class 9 Mathematics</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/class/class-9" className="hover:text-white transition-colors">
                  Chapters &amp; Solutions
                </Link>
              </li>
              <li>
                <Link to="/class/class-9?view=exercises" className="hover:text-white transition-colors">
                  Exercise Wise
                </Link>
              </li>
              <li>
                <Link to="/class/class-9?view=pdf" className="hover:text-white transition-colors">
                  PDF Notes
                </Link>
              </li>
              <li>
                <Link to="/class/class-9?view=videos" className="hover:text-white transition-colors">
                  Video Lectures
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Class 10 Mathematics */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Class 10 Mathematics</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/class/class-10" className="hover:text-white transition-colors">
                  Chapters &amp; Solutions
                </Link>
              </li>
              <li>
                <Link to="/class/class-10?view=exercises" className="hover:text-white transition-colors">
                  Exercise Wise
                </Link>
              </li>
              <li>
                <Link to="/class/class-10?view=pdf" className="hover:text-white transition-colors">
                  PDF Notes
                </Link>
              </li>
              <li>
                <Link to="/class/class-10?view=videos" className="hover:text-white transition-colors">
                  Video Lectures
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Contact Us */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-brand-purple-light shrink-0 mt-0.5" />
                <a href="mailto:hello@mathgurupk.com" className="hover:text-white transition-colors break-all">
                  hello@mathgurupk.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-brand-purple-light shrink-0 mt-0.5" />
                <span className="tabular-nums">+92 300 000 0000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-purple-light shrink-0 mt-0.5" />
                <span>Pakistan</span>
              </li>
              <li className="pt-1">
                <Link to="/contact" className="text-brand-purple-light hover:text-white transition-colors">
                  Send a Message
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Discreet Admin Login Entry Point */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© 2026 Math Guru PK. All Rights Reserved.</p>
          <Link
            to="/admin/login"
            className="text-white/45 hover:text-white/80 transition-colors focus:outline-none focus-visible:underline"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
