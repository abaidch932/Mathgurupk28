import { FormEvent, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/class/class-9', label: 'Class 9' },
  { to: '/class/class-10', label: 'Class 10' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [queryText, setQueryText] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = queryText.trim();
    if (!cleaned) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(`/search?q=${encodeURIComponent(cleaned)}`);
    setQueryText('');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-brand-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple rounded-lg"
          aria-label="Math Guru PK Home"
          onClick={() => setMobileOpen(false)}
        >
          <Logo variant="dark" />
        </Link>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
                  isActive
                    ? 'text-brand-purple border-brand-purple'
                    : 'text-brand-navy/85 border-transparent hover:text-brand-purple hover:border-brand-purple/40'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Search icon + Mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-brand-navy hover:text-brand-purple hover:bg-brand-purple-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple cursor-pointer"
            aria-label="Search chapters and exercises"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-11 h-11 rounded-xl flex items-center justify-center text-brand-navy hover:text-brand-purple hover:bg-brand-purple-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Inline Search Drawer */}
      {searchOpen && (
        <div className="border-t border-brand-gray bg-white shadow-md">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-brand-navy/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search chapters, exercises, or topics (e.g. Matrices, Quadratic, 1.1)..."
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-brand-gray text-sm text-brand-navy placeholder:text-brand-navy/45 focus:outline-none focus:ring-2 focus:ring-brand-purple"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-brand-purple text-white text-sm font-medium hover:bg-brand-purple-dark transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-brand-navy/60 hover:bg-brand-gray transition-colors cursor-pointer"
              aria-label="Close search"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-brand-gray bg-white shadow-lg">
          <nav className="px-4 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `min-h-[48px] px-4 rounded-xl flex items-center text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-purple-light text-brand-purple'
                      : 'text-brand-navy hover:bg-brand-purple-soft hover:text-brand-purple'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
