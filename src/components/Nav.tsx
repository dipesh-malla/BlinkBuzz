import { useEffect, useState } from 'react';
import Logo from './Logo';

const links = [
  { href: '#about', label: 'About' },
  { href: '#services', label: 'What we do' },
  { href: '#projects', label: 'Projects' },
  { href: '#team', label: 'Team' },
];

export default function Nav({ showTeam }: { showTeam: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = links.filter((l) => showTeam || l.href !== '#team');

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'bg-night/95 shadow-lg shadow-black/20 backdrop-blur' : 'bg-transparent'}`}>
      <nav className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" aria-label="BlinkBuzz home"><Logo /></a>
        <div className="hidden items-center gap-8 md:flex">
          {items.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-ivory/80 transition hover:text-ivory">{l.label}</a>
          ))}
          <a href="#contact" className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-citrus-dark">Get in touch</a>
        </div>
        <button className="rounded-lg p-2 text-ivory md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="border-t border-ivory/10 px-5 pb-6 md:hidden">
          {[...items, { href: '#contact', label: 'Get in touch' }].map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 font-display text-lg text-ivory">{l.label}</a>
          ))}
        </div>
      )}
    </header>
  );
}
