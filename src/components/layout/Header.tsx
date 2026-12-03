import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../Logo';
import Icon from '../Icon';
import { useSiteContent } from '../../lib/content';

const links = [
  { to: '/portfolio', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/insights', label: 'Insights' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { services, posts } = useSiteContent();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const core = services.filter((s) => s.grp === 'core');
  const spec = services.filter((s) => s.grp === 'specialist');
  const nav = links.filter((l) => l.to !== '/insights' || posts.length > 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // close menus on navigation
  useEffect(() => {
    setMenu(false);
    setMega(false);
  }, [pathname]);

  useEffect(() => {
    if (!mega) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !megaRef.current?.contains(e.target as Node)) setMega(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [mega]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
  }, [menu]);

  const linkCls = ({ isActive }: { isActive: boolean }) => `text-[15px] font-medium transition ${isActive ? 'text-forest' : 'text-forest/70 hover:text-forest'}`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled || mega ? 'bg-ivory/95 shadow-[0_1px_0_rgba(20,37,29,.08)] backdrop-blur-md' : ''}`}>
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link to="/" aria-label="BlinkBuzz home"><Logo tone="light" /></Link>

        <div className="hidden items-center gap-9 lg:flex">
          <div ref={megaRef} className="relative">
            <button
              className={`flex items-center gap-1.5 text-[15px] font-medium transition ${pathname.startsWith('/services') ? 'text-forest' : 'text-forest/70 hover:text-forest'}`}
              aria-expanded={mega}
              aria-controls="mega-menu"
              onClick={() => setMega((d) => !d)}
            >
              Services
              <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${mega ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
            </button>
            {mega && (
              <div id="mega-menu" className="absolute left-1/2 top-full mt-5 w-[760px] -translate-x-[38%] overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-25px_rgba(20,37,29,.4)] ring-1 ring-forest/5">
                <div className="grid grid-cols-[1.35fr_1fr]">
                  <div className="p-4">
                    <p className="px-3 pb-2 pt-1 text-xs font-medium text-moss">Core service lines</p>
                    {core.map((s) => (
                      <Link key={s.slug} to={`/services/${s.slug}`} className="group flex gap-4 rounded-2xl p-3 transition hover:bg-sage">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-ivory transition group-hover:bg-citrus group-hover:text-forest"><Icon name={s.icon} className="h-5 w-5" /></span>
                        <span>
                          <span className="block font-display font-semibold">{s.title}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-moss">{s.summary}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="bg-ivory p-4">
                    <p className="px-3 pb-2 pt-1 text-xs font-medium text-moss">Specialist services</p>
                    {spec.map((s) => (
                      <Link key={s.slug} to={`/services/${s.slug}`} className="block rounded-xl px-3 py-2.5 text-[15px] font-medium transition hover:bg-white">
                        {s.title}
                      </Link>
                    ))}
                    <Link to="/services" className="mt-3 flex items-center justify-between rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-ivory">
                      All services <Icon name="arrow" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          {nav.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>
          ))}
        </div>

        <Link to="/quote" className="group hidden items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-2 lg:inline-flex">
          Get a quote
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-citrus transition-transform group-hover:scale-150" />
        </Link>

        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/quote" className="rounded-full bg-forest px-4 py-2 text-sm font-semibold text-ivory">Get a quote</Link>
          <button className="rounded-lg p-2" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 8h16M4 16h16" /></svg>
          </button>
        </div>
      </nav>

      {/* mobile slide-out */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menu ? '' : 'pointer-events-none'}`} aria-hidden={!menu}>
        <div className={`absolute inset-0 bg-forest/40 transition-opacity duration-300 ${menu ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMenu(false)} />
        <div className={`absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto bg-forest p-6 text-ivory transition-transform duration-300 ease-out ${menu ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <Logo />
            <button className="rounded-lg p-2" aria-label="Close menu" onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <Link tabIndex={menu ? 0 : -1} to="/services" className="display mt-10 block text-3xl">Services</Link>
          <ul className="mt-3 space-y-1 border-l border-ivory/15 pl-4">
            {services.map((s) => (
              <li key={s.slug}><Link tabIndex={menu ? 0 : -1} to={`/services/${s.slug}`} className="block py-1.5 text-[15px] text-ivory/80">{s.title}</Link></li>
            ))}
          </ul>
          <ul className="mt-6 space-y-2">
            {nav.map((l) => (
              <li key={l.to}><Link tabIndex={menu ? 0 : -1} to={l.to} className="display block py-1 text-3xl">{l.label}</Link></li>
            ))}
          </ul>
          <Link tabIndex={menu ? 0 : -1} to="/quote" className="mt-auto rounded-full bg-citrus py-3.5 text-center font-semibold text-forest">Get a quote</Link>
        </div>
      </div>
    </header>
  );
}
