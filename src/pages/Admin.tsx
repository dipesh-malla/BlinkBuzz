import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseReady } from '../lib/supabase';
import Logo from '../components/Logo';
import { Route, Routes, Navigate } from 'react-router-dom';
import SettingsEditor from '../admin/SettingsEditor';
import BrandAdmin from '../admin/BrandAdmin';
import QuotesView from '../admin/QuotesView';
import SubscribersView from '../admin/SubscribersView';
import SeoAdmin from '../admin/SeoAdmin';
import IntegrationsCard from '../admin/IntegrationsCard';
import { EventsAdmin, InsightsAdmin, ServicesAdmin, TeamAdmin, WorkAdmin } from '../admin/editors';
import { FaqsAdmin, TestimonialsAdmin } from '../admin/content';
import AdminShell, { PageTop, card, type NavGroup } from '../admin/AdminShell';
import Dashboard from '../admin/Dashboard';
import SectionsAdmin from '../admin/SectionsAdmin';
import Inbox from '../admin/Inbox';
import EmailAdmin from '../admin/EmailAdmin';

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  // true after opening the link in a password-reset email: show "choose a new password" first
  const [recovering, setRecovering] = useState(() => window.location.hash.includes('type=recovery'));
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.title = 'Admin · BlinkBuzz';
    supabase.auth.getSession().then(({ data }) => {
      // a session left open in a closed tab past the idle limit is ended on return
      if (data.session && idleTooLong()) {
        supabase.auth.signOut();
        setNotice('You were signed out after 30 minutes without activity.');
        setSession(null);
      } else setSession(data.session);
    });
    const { data } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === 'PASSWORD_RECOVERY') setRecovering(true);
      if (e === 'SIGNED_IN') markActive();
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }
    setChecking(true);
    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        setIsAdmin(Boolean(data));
        setChecking(false);
      });
  }, [session]);

  if (!supabaseReady) return <Shell><p className="text-moss">Supabase isn't configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</p></Shell>;
  if (recovering && session) return <Shell><NewPassword onDone={() => { setRecovering(false); window.history.replaceState(null, '', '/admin'); }} /></Shell>;
  if (!session) return <Shell><Login notice={notice} /></Shell>;
  if (checking) return <Shell><p className="text-moss">Checking access…</p></Shell>;
  if (!isAdmin)
    return (
      <Shell>
        <p className="font-medium">Signed in as {session.user.email}, but this account isn't an admin.</p>
        <p className="mt-2 text-sm text-moss">Ask the site owner to add your user ID to the admins table:</p>
        <code className="mt-3 block break-all rounded-lg bg-sage p-3 text-xs">{session.user.id}</code>
        <button onClick={() => supabase.auth.signOut()} className="mt-6 text-sm font-semibold text-citrus-dark underline">Sign out</button>
      </Shell>
    );

  return (
    <>
      <IdleTimeout onTimeout={() => setNotice('You were signed out after 30 minutes without activity.')} />
      <AdminApp session={session} />
    </>
  );
}

/* ---------- idle timeout ---------- */
const IDLE_MS = 30 * 60 * 1000; // sign out after 30 minutes without activity
const WARN_MS = 60 * 1000; // show a warning for the last minute
const LAST = 'bb-admin-last-active';
const now = () => Date.now();
function markActive() {
  try { localStorage.setItem(LAST, String(now())); } catch { /* private mode: timer still runs in this tab */ }
}
function lastActive() {
  try { return Number(localStorage.getItem(LAST)) || 0; } catch { return 0; }
}
const idleTooLong = () => { const t = lastActive(); return t > 0 && now() - t > IDLE_MS; };

/** Signs the admin out after 30 idle minutes. Activity in any open admin tab counts, so a second tab doesn't log you out. */
function IdleTimeout({ onTimeout }: { onTimeout: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  const last = useRef(0);
  const done = useRef(onTimeout);
  done.current = onTimeout;
  useEffect(() => {
    if (!lastActive()) markActive();
    const bump = () => {
      // write at most every 5 s so typing doesn't hammer storage
      if (now() - last.current > 5000) { last.current = now(); markActive(); }
    };
    const evs = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'focus'] as const;
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const t = window.setInterval(() => {
      const rest = IDLE_MS - (now() - (lastActive() || now()));
      if (rest <= 0) {
        window.clearInterval(t);
        supabase.auth.signOut();
        done.current();
      } else setLeft(rest <= WARN_MS ? Math.ceil(rest / 1000) : null);
    }, 1000);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(t);
    };
  }, []);
  if (left === null) return null;
  return (
    <div role="alertdialog" aria-live="assertive" className="fixed inset-x-0 bottom-6 z-[90] mx-auto w-[min(92vw,420px)] rounded-2xl bg-night p-5 text-ivory shadow-2xl">
      <p className="font-semibold">Still there?</p>
      <p className="mt-1 text-sm text-ivory/75">For security you'll be signed out in {left} seconds. Unsaved changes will be lost.</p>
      <button type="button" autoFocus onClick={() => { last.current = now(); markActive(); setLeft(null); }} className="mt-4 rounded-full bg-citrus px-5 py-2 text-sm font-semibold text-night">Stay signed in</button>
    </div>
  );
}

function AdminApp({ session }: { session: Session }) {
  const [counts, setCounts] = useState({ msgs: 0, quotes: 0, faqs: 0, services: 0, sections: 0 });
  useEffect(() => {
    Promise.all([
      supabase.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('quotes').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('faqs').select('id', { count: 'exact', head: true }),
      supabase.from('services').select('id', { count: 'exact', head: true }),
      supabase.from('home_sections').select('key', { count: 'exact', head: true }).is('removed_at', null),
    ]).then(([m, q, f, s, h]) => setCounts({ msgs: m.count ?? 0, quotes: q.count ?? 0, faqs: f.count ?? 0, services: s.count ?? 0, sections: h.count ?? 0 }));
  }, []);

  const groups: NavGroup[] = [
    { items: [{ to: '/admin', label: 'Dashboard', icon: 'dash' }] },
    { label: 'Website', items: [
      { to: '/admin/sections', label: 'Home page sections', icon: 'home', badge: counts.sections },
      { to: '/admin/pages', label: 'Pages and site text', icon: 'pages' },
      { to: '/admin/services', label: 'Services', icon: 'svc', badge: counts.services },
      { to: '/admin/work', label: 'Work and case studies', icon: 'work' },
      { to: '/admin/events', label: 'Events', icon: 'cal' },
      { to: '/admin/testimonials', label: 'Testimonials', icon: 'quote' },
      { to: '/admin/faqs', label: 'FAQs', icon: 'faq', badge: counts.faqs },
      { to: '/admin/insights', label: 'Insights', icon: 'ins' },
      { to: '/admin/team', label: 'Our story and team', icon: 'team' },
    ] },
    { label: 'Inbox', items: [
      { to: '/admin/messages', label: 'Messages', icon: 'inbox', badge: counts.msgs },
      { to: '/admin/quotes', label: 'Quote requests', icon: 'quoteR', badge: counts.quotes },
      { to: '/admin/subscribers', label: 'Subscribers', icon: 'subs' },
    ] },
    { label: 'Settings', items: [
      { to: '/admin/brand', label: 'Brand and contact', icon: 'brand' },
      { to: '/admin/email', label: 'Email notifications', icon: 'mail' },
      { to: '/admin/seo', label: 'SEO', icon: 'seo' },
      { to: '/admin/integrations', label: 'Integrations', icon: 'plug' },
      { to: '/admin/admins', label: 'Admins', icon: 'shield' },
    ] },
  ];

  const wrap = (crumb: string, title: string, el: React.ReactNode) => <><PageTop crumb={crumb} title={title} />{el}</>;
  return (
    <AdminShell groups={groups} session={session}>
      <Routes>
        <Route index element={<Dashboard name={String(session.user.user_metadata?.full_name ?? session.user.user_metadata?.name ?? '')} />} />
        <Route path="sections" element={<SectionsAdmin />} />
        <Route path="pages" element={wrap('Website', 'Pages and site text', <SettingsEditor />)} />
        <Route path="services" element={wrap('Website', 'Services', <ServicesAdmin />)} />
        <Route path="work" element={wrap('Website', 'Work and case studies', <WorkAdmin />)} />
        <Route path="events" element={wrap('Website', 'Events', <EventsAdmin />)} />
        <Route path="testimonials" element={wrap('Website', 'Testimonials', <TestimonialsAdmin />)} />
        <Route path="faqs" element={wrap('Website', 'FAQs', <FaqsAdmin />)} />
        <Route path="insights" element={wrap('Website', 'Insights', <InsightsAdmin />)} />
        <Route path="team" element={wrap('Website', 'Our story and team', <TeamAdmin />)} />
        <Route path="messages" element={<Inbox onCount={(n) => setCounts((c) => (c.msgs === n ? c : { ...c, msgs: n }))} />} />
        <Route path="quotes" element={wrap('Inbox', 'Quote requests', <QuotesView />)} />
        <Route path="subscribers" element={wrap('Inbox', 'Subscribers', <SubscribersView />)} />
        <Route path="brand" element={wrap('Settings', 'Brand and contact', <BrandAdmin />)} />
        <Route path="email" element={<EmailAdmin />} />
        <Route path="seo" element={wrap('Settings', 'SEO', <SeoAdmin />)} />
        <Route path="integrations" element={wrap('Settings', 'Integrations', <IntegrationsCard />)} />
        <Route path="admins" element={wrap('Settings', 'Admins', <Admins session={session} />)} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminShell>
  );
}

function Admins({ session }: { session: Session }) {
  return (
    <div className={`${card} max-w-2xl space-y-4 text-[14px]`}>
      <p>You are signed in as <b>{session.user.email}</b>, an admin.</p>
      <div>
        <p className="font-semibold">To add another admin</p>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-forest/80">
          <li>Ask them to sign up or be invited in Supabase → Authentication → Users.</li>
          <li>Copy their user ID from that list.</li>
          <li>In Supabase → Table editor → <code className="rounded bg-sage px-1">admins</code>, add a row with that user ID.</li>
        </ol>
      </div>
      <p className="text-moss">Your user ID: <code className="break-all rounded bg-sage px-1.5 py-0.5 text-xs">{session.user.id}</code></p>
      <p className="text-moss">For safety, switch off public sign-ups in Supabase → Authentication → Sign in / Providers once your team has accounts.</p>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-night px-5">
      <div className="w-full max-w-md rounded-3xl bg-ivory p-8 sm:p-10">
        <Logo tone="light" />
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

const RESET_URL = `${window.location.origin}/admin`;

function explain(msg: string) {
  if (/invalid login credentials/i.test(msg)) return 'That email and password don’t match an admin account. Check for typos, or reset your password below.';
  if (/email not confirmed/i.test(msg)) return 'This email hasn’t been confirmed yet. Open the confirmation email from Supabase first.';
  if (/rate limit|too many/i.test(msg)) return 'Too many attempts. Wait a few minutes and try again.';
  if (/failed to fetch|network/i.test(msg)) return 'Can’t reach the server. Check your connection and try again.';
  return msg;
}

function Login({ notice }: { notice?: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [mode, setMode] = useState<'in' | 'forgot'>('in');
  const [sent, setSent] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setErr('');
    const email = String(d.get('email')).trim().toLowerCase();
    if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: RESET_URL });
      setBusy(false);
      if (error) setErr(explain(error.message));
      else setSent(email);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: String(d.get('password')) });
    setBusy(false);
    if (error) setErr(explain(error.message));
  }

  if (sent)
    return (
      <div className="space-y-3">
        <h1 className="font-display text-2xl font-bold">Check your email</h1>
        <p className="text-sm text-moss">If {sent} is an admin account, a link to choose a new password is on its way. It can take a minute, and may land in spam.</p>
        <button type="button" onClick={() => { setSent(''); setMode('in'); }} className="text-sm font-semibold text-citrus-dark underline">Back to sign in</button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="font-display text-2xl font-bold">{mode === 'in' ? 'Admin sign in' : 'Reset your password'}</h1>
      {notice && mode === 'in' && <p className="rounded-xl bg-sage px-4 py-3 text-sm">{notice}</p>}
      {mode === 'forgot' && <p className="text-sm text-moss">Enter your admin email and we’ll send a link to choose a new password.</p>}
      <input name="email" type="email" required placeholder="Email" autoComplete="username" className="field" />
      {mode === 'in' && <input name="password" type="password" required placeholder="Password" autoComplete="current-password" className="field" />}
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      <button disabled={busy} className="w-full rounded-full bg-citrus py-3 font-semibold text-night hover:bg-citrus-dark disabled:opacity-60">
        {busy ? (mode === 'in' ? 'Signing in…' : 'Sending…') : mode === 'in' ? 'Sign in' : 'Send reset link'}
      </button>
      <button type="button" onClick={() => { setMode(mode === 'in' ? 'forgot' : 'in'); setErr(''); }} className="block text-sm font-semibold text-citrus-dark underline">
        {mode === 'in' ? 'Forgot password?' : 'Back to sign in'}
      </button>
    </form>
  );
}

function NewPassword({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const p1 = String(d.get('p1'));
    if (p1.length < 10) return setErr('Use at least 10 characters.');
    if (p1 !== String(d.get('p2'))) return setErr('The two passwords don’t match.');
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.updateUser({ password: p1 });
    setBusy(false);
    if (error) setErr(explain(error.message));
    else { markActive(); onDone(); }
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Choose a new password</h1>
      <input name="p1" type="password" required placeholder="New password (10+ characters)" autoComplete="new-password" className="field" />
      <input name="p2" type="password" required placeholder="Type it again" autoComplete="new-password" className="field" />
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      <button disabled={busy} className="w-full rounded-full bg-citrus py-3 font-semibold text-night hover:bg-citrus-dark disabled:opacity-60">{busy ? 'Saving…' : 'Save and continue'}</button>
    </form>
  );
}
