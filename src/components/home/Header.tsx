import { useEffect, useRef, useState } from 'react';
import Logo from '../Logo';
import type { Service } from '../../lib/types';

export const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export default function Header({ services, hasWork }: { services: Service[]; hasWork: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drop) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !dropRef.current?.contains(e.target as Node)) setDrop(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [drop]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
  }, [menu]);

  const links = [
    { href: '#solutions', label: 'Solutions' },
    ...(hasWork ? [{ href: '#work', label: 'Work' }] : []),
    { href: '#approach', label: 'Approach' },
    { href: '#about', label: 'About' },
  ];

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled ? 'bg-ivory/90 shadow-[0_1px_0_rgba(20,37,29,.08)] backdrop-blur-md' : ''}`}>
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a href="#top" aria-label="BlinkBuzz home"><Logo tone="light" /></a>

        <div className="hidden items-center gap-9 lg:flex">
          <div ref={dropRef} className="relative">
            <button
              className="flex items-center gap-1.5 text-[15px] font-medium text-forest/80 transition hover:text-forest"
              aria-expanded={drop}
              aria-haspopup="true"
              onClick={() => setDrop((d) => !d)}
            >
              Services
              <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${drop ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
            </button>
            {drop && (
              <div className="absolute left-1/2 top-full mt-4 w-[560px] -translate-x-1/2 rounded-2xl bg-white p-3 shadow-[0_24px_60px_-20px_rgba(20,37,29,.35)] ring-1 ring-forest/5">
                <ul className="grid grid-cols-2 gap-1">
                  {services.map((s, i) => (
                    <li key={s.id}>
                      <a href={`#${slug(s.title)}`} onClick={() => setDrop(false)} className="flex gap-3 rounded-xl p-3 transition hover:bg-sage">
                        <span className="font-display text-sm font-semibold text-citrus-dark">{String(i + 1).padStart(2, '0')}</span>
                        <span>
                          <span className="block text-sm font-semibold">{s.title}</span>
                          <span className="mt-0.5 block text-xs leading-snug text-moss">{s.summary}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[15px] font-medium text-forest/80 transition hover:text-forest">{l.label}</a>
          ))}
        </div>

        <a href="#contact" className="group hidden items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-2 lg:inline-flex">
          Let's talk
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-citrus transition-transform group-hover:scale-150" />
        </a>

        <button className="rounded-lg p-2 lg:hidden" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 8h16M4 16h16" /></svg>
        </button>
      </nav>

      {/* mobile slide-out */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? '' : 'pointer-events-none'}`} aria-hidden={!menu}>
        <div className={`absolute inset-0 bg-forest/40 transition-opacity duration-300 ${menu ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMenu(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-forest p-6 text-ivory transition-transform duration-300 ease-out ${menu ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <Logo />
            <button className="rounded-lg p-2" aria-label="Close menu" onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <p className="mt-10 text-sm text-ivory/50">Services</p>
          <ul className="mt-2 space-y-1">
            {services.map((s) => (
              <li key={s.id}><a tabIndex={menu ? 0 : -1} href={`#${slug(s.title)}`} onClick={() => setMenu(false)} className="block py-1.5 text-[15px] text-ivory/85">{s.title}</a></li>
            ))}
          </ul>
          <ul className="mt-8 space-y-2 border-t border-ivory/10 pt-6">
            {links.map((l) => (
              <li key={l.href}><a tabIndex={menu ? 0 : -1} href={l.href} onClick={() => setMenu(false)} className="display block py-1 text-3xl">{l.label}</a></li>
            ))}
          </ul>
          <a tabIndex={menu ? 0 : -1} href="#contact" onClick={() => setMenu(false)} className="mt-auto rounded-full bg-citrus py-3.5 text-center font-semibold text-forest">Let's talk</a>
        </div>
      </div>
    </header>
  );
}
