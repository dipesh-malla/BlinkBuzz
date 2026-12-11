import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import Logo from '../components/Logo';

const P: Record<string, ReactNode> = {
  dash: <><rect x="3" y="3" width="7" height="9" rx="2" /><rect x="14" y="3" width="7" height="5" rx="2" /><rect x="14" y="12" width="7" height="9" rx="2" /><rect x="3" y="16" width="7" height="5" rx="2" /></>,
  home: <path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
  pages: <><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4" /></>,
  svc: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  work: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" /></>,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  quote: <path d="M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6" />,
  faq: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 0c0 2-2.5 2-2.5 4M12 17h.01" /></>,
  ins: <><path d="M4 4h16v16H4z" /><path d="M8 9h8M8 13h8M8 17h5" /></>,
  team: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.5 3.4-5 6.5-5s5.7 1.5 6.5 5" /><circle cx="17.5" cy="9" r="2.5" /><path d="M17 14c2.3.2 3.8 1.6 4.5 4" /></>,
  inbox: <><path d="M3 13l3-8h12l3 8v6H3z" /><path d="M3 13h5l1 3h6l1-3h5" /></>,
  quoteR: <><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  subs: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  brand: <><circle cx="12" cy="12" r="9" /><circle cx="8.5" cy="10" r="1.3" /><circle cx="12" cy="7.5" r="1.3" /><circle cx="15.5" cy="10" r="1.3" /><path d="M12 21a3 3 0 010-6h2" /></>,
  mail: <><path d="M4 5h16v14H4z" /><path d="M4 7l8 6 8-6" /></>,
  seo: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  plug: <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4" />,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  ext: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />,
  out: <path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 17l-5-5 5-5M5 12h11" />,
};
export const AIcon = ({ k }: { k: string }) => <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[k]}</svg>;

export type NavItem = { to: string; label: string; icon: string; badge?: number };
export type NavGroup = { label?: string; items: NavItem[] };

export default function AdminShell({ groups, session, children }: { groups: NavGroup[]; session: Session; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const name = session.user.email ?? '';
  return (
    <div className="min-h-screen bg-[#EEEBE2] text-forest lg:grid lg:grid-cols-[252px_1fr]">
      {/* sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[252px] flex-col overflow-hidden bg-forest px-4 pb-5 pt-6 text-ivory transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div aria-hidden className="pointer-events-none absolute -right-24 bottom-16 h-56 w-56 rounded-full border border-ivory/[.07] shadow-[0_0_0_30px_rgba(245,243,236,.02)]" />
        <a href="/" className="px-2.5"><Logo /></a>
        <p className="mt-1.5 px-2.5 text-[11px] text-ivory/50">Admin · blinkbuzz.com.np</p>
        <nav className="mt-3 flex-1 overflow-y-auto [scrollbar-width:none]" aria-label="Admin">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.label ? <p className="mx-2.5 mb-1.5 mt-5 text-[11px] font-semibold text-ivory/40">{g.label}</p> : <div className="h-3" />}
              {g.items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.to === '/admin'}
                  className={({ isActive }) => `relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-colors ${isActive ? 'bg-ivory/10 text-white shadow-[inset_3px_0_0_#F28A3D]' : 'text-ivory/75 hover:bg-ivory/5 hover:text-white'}`}
                >
                  <AIcon k={it.icon} />
                  {it.label}
                  {!!it.badge && <em className={`ml-auto rounded-full px-2 text-[11px] font-bold not-italic ${g.label === 'Inbox' ? 'bg-citrus text-forest' : 'bg-ivory/10 text-ivory/75'}`}>{it.badge}</em>}
                </NavLink>
              ))}
            </div>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] text-ivory/75 hover:text-white"><AIcon k="ext" />View live site</a>
        </nav>
        <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-ivory/[.06] px-3 py-2.5 text-xs text-ivory/60">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-citrus font-display text-[13px] font-bold text-forest">{name.charAt(0).toUpperCase()}</span>
          <span className="min-w-0 flex-1"><b className="block truncate text-[12.5px] font-semibold text-white">{name}</b>Admin</span>
          <button onClick={() => supabase.auth.signOut()} className="rounded-lg p-1.5 hover:bg-ivory/10 hover:text-white" aria-label="Sign out" title="Sign out"><AIcon k="out" /></button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-forest/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0">
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-forest/10 bg-[#EEEBE2]/95 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2" aria-label="Open admin menu"><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
          <Logo tone="light" />
        </div>
        <main className="px-4 py-6 sm:px-7 lg:px-8 lg:py-7">{children}</main>
      </div>
    </div>
  );
}

/** Page title row used at the top of every admin screen. */
export function PageTop({ crumb, title, children }: { crumb: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] text-moss">{crumb}</p>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-[-0.02em]">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export const btn = {
  o: 'inline-flex h-10 items-center gap-2 rounded-[13px] bg-citrus px-4 text-[13px] font-semibold text-forest transition hover:bg-citrus-dark disabled:opacity-50',
  d: 'inline-flex h-10 items-center gap-2 rounded-[13px] bg-forest px-4 text-[13px] font-semibold text-ivory transition hover:bg-forest-2 disabled:opacity-50',
  l: 'inline-flex h-10 items-center gap-2 rounded-[13px] border border-forest/10 bg-white px-4 text-[13px] font-semibold transition hover:border-forest/30 disabled:opacity-50',
  sm: '!h-8 !rounded-[10px] !px-3 !text-[12.5px]',
};
export const card = 'rounded-[22px] border border-forest/[.08] bg-white p-5';
