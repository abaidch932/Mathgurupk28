interface LogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
}

export function Logo({ variant = 'dark', showTagline = false }: LogoProps) {
  const isLight = variant === 'light';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 ring-1 ${
          isLight ? 'ring-white/25 bg-[#0A2E6E]' : 'ring-brand-navy/10 bg-[#0A2E6E] shadow-sm'
        }`}
      >
        <img
          src="/assets/aistudio/Design_math_channel_logo_2K_202608241237_d9b3e826.jpeg"
          alt="Math Guru PK logo"
          className="w-full h-full object-cover scale-[1.49] block select-none"
          draggable={false}
        />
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
