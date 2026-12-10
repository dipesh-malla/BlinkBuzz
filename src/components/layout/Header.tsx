import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../Logo';
import Icon from '../Icon';
import { useSiteContent } from '../../lib/content';

const links = [
  { to: '/#solutions', label: 'Solutions' },
  { to: '/portfolio', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/insights', label: 'Insights' },
];

export default function Header() {
  const { services, posts } = useSiteContent();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const core = services.filter((s) => s.grp !== 'rd');
  const rd = services.find((s) => s.grp === 'rd');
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

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `relative text-[14.5px] font-medium transition after:absolute after:inset-x-0 after:-bottom-2 after:h-0.5 after:rounded after:bg-citrus after:transition-opacity ${isActive ? 'text-forest after:opacity-100' : 'text-forest/75 after:opacity-0 hover:text-forest'}`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled || mega ? 'bg-ivory/95 shadow-[0_1px_0_rgba(20,37,29,.08)] backdrop-blur-md' : ''}`}>
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link to="/" aria-label="BlinkBuzz home"><Logo tone="light" /></Link>

        <div className="hidden items-center gap-9 lg:flex">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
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
                    <p className="px-3 pb-2 pt-1 text-xs font-medium text-moss">Our services</p>
                    {core.map((s) => (
                      <Link key={s.slug} to={`/services/${s.slug}`} className="group flex items-center gap-3.5 rounded-2xl px-3 py-2 transition hover:bg-sage">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FBF7EF]">
                          {s.image_url ? <img src={s.image_url} alt="" className="h-9 w-9 object-contain mix-blend-multiply" /> : <Icon name={s.icon} className="h-5 w-5" />}
                        </span>
                        <span>
                          <span className="block font-display text-[15px] font-semibold leading-tight">{s.title}</span>
                          <span className="mt-0.5 block text-[12.5px] leading-snug text-moss">{s.summary}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="flex flex-col bg-forest p-5 text-ivory">
                    {rd && (
                      <Link to={`/services/${rd.slug}`} className="group block">
                        <span className="block h-36 overflow-hidden rounded-2xl bg-cover bg-center" style={{ backgroundImage: `url(${rd.image_url || '/img/bulb-v2.webp'})` }} />
                        <span className="mt-4 block text-xs font-medium text-citrus">Built into every project</span>
                        <span className="mt-1 block font-display text-xl font-semibold">{rd.title}</span>
                        <span className="mt-1.5 block text-[13px] leading-snug text-ivory/65">{rd.summary}</span>
                      </Link>
                    )}
                    <div className="flex-1" />
                    <Link to="/services" className="mt-4 flex items-center justify-between rounded-xl bg-citrus px-4 py-3 text-sm font-semibold text-forest">
                      All services <Icon name="arrow" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          {nav.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => linkCls({ isActive: isActive && !l.to.includes('#') })}>{l.label}</NavLink>
          ))}
        </div>

        <Link to="/contact" className="hidden items-center gap-2.5 rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-citrus-dark lg:inline-flex">
          Let's Talk <span aria-hidden="true">→</span>
        </Link>

        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/contact" className="rounded-full bg-citrus px-4 py-2 text-sm font-semibold text-forest">Let's Talk</Link>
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
          <Link tabIndex={menu ? 0 : -1} to="/contact" className="mt-auto rounded-full bg-citrus py-3.5 text-center font-semibold text-forest">Let's Talk</Link>
        </div>
      </div>
    </header>
  );
}
