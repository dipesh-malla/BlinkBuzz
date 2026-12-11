import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from '../Logo';
import Icon from '../Icon';
import { useSiteContent } from '../../lib/content';
import { pillars, servicePath } from '../../lib/services';

const links = [
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
];

export default function Header() {
  const { services } = useSiteContent();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hover, setHover] = useState(false);
  const main = pillars(services);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // close menus on navigation
  useEffect(() => {
    setMenu(false);
    setHover(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
  }, [menu]);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `relative text-[14.5px] font-medium transition after:absolute after:inset-x-0 after:-bottom-2 after:h-0.5 after:rounded after:bg-citrus after:transition-opacity ${isActive ? 'text-forest after:opacity-100' : 'text-forest/75 after:opacity-0 hover:text-forest'}`;

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${scrolled || hover ? 'bg-ivory/95 shadow-[0_1px_0_rgba(20,37,29,.08)] backdrop-blur-md' : ''}`}>
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Link to="/" aria-label="BlinkBuzz home"><Logo tone="light" /></Link>

        <div className="hidden items-center gap-9 lg:flex">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          {/* The label is a normal link to /services (also on touch screens); hovering or focusing it shows the three services. */}
          <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHover(false); }}>
            <NavLink to="/services" className={linkCls}>Services</NavLink>
            {hover && (
              <div className="absolute left-1/2 top-full w-[380px] -translate-x-1/2 pt-5">
                <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-[0_30px_70px_-25px_rgba(20,37,29,.4)] ring-1 ring-forest/5">
                  {main.map((s) => (
                    <Link key={s.slug} to={servicePath(s)} className="flex items-center gap-3.5 rounded-2xl px-3 py-2.5 transition hover:bg-sage">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FBF7EF]">
                        {s.image_url ? <img src={s.image_url} alt="" className="h-10 w-10 object-contain mix-blend-multiply" /> : <Icon name={s.icon} className="h-5 w-5" />}
                      </span>
                      <span>
                        <span className="block font-display text-[15px] font-semibold leading-tight">{s.title}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-moss">{s.summary}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => linkCls({ isActive })}>{l.label}</NavLink>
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
            {main.map((s) => (
              <li key={s.slug}><Link tabIndex={menu ? 0 : -1} to={servicePath(s)} className="block py-1.5 text-[15px] text-ivory/80">{s.title}</Link></li>
            ))}
          </ul>
          <ul className="mt-6 space-y-2">
            {links.map((l) => (
              <li key={l.to}><Link tabIndex={menu ? 0 : -1} to={l.to} className="display block py-1 text-3xl">{l.label}</Link></li>
            ))}
          </ul>
          <Link tabIndex={menu ? 0 : -1} to="/contact" className="mt-auto rounded-full bg-citrus py-3.5 text-center font-semibold text-forest">Let's Talk</Link>
        </div>
      </div>
    </header>
  );
}
