const ITEMS = [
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

export function SocialFloatingBar() {
  return (
    <aside
      aria-label="Social media links"
      className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 flex-col bg-brand-purple rounded-l-2xl shadow-lg overflow-hidden"
    >
      {ITEMS.map((item, idx) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className={`w-11 h-11 flex items-center justify-center text-white hover:bg-brand-purple-dark transition-colors ${
            idx > 0 ? 'border-t border-white/15' : ''
          }`}
        >
          {item.icon}
        </a>
      ))}
    </aside>
  );
}
