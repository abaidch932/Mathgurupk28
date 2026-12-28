interface LogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

export function Logo({ variant = 'dark', showTagline = false }: LogoProps) {
  const isLight = variant === 'light';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          isLight ? 'bg-brand-purple text-white' : 'bg-brand-purple text-white shadow-sm'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 7H9l6.5 7L9 21h11" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            isLight ? 'text-white' : 'text-brand-navy'
          }`}
        >
          Math Guru <span className={isLight ? 'text-brand-purple-light' : 'text-brand-purple'}>PK</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-normal mt-1 tracking-wide ${
              isLight ? 'text-white/70' : 'text-brand-navy/60'
            }`}
          >
            Learn • Practice • Excel
          </span>
        )}
      </span>
    </span>
  );
}
