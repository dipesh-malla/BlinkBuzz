import { useEffect, useState, type FormEvent } from 'react';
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

  useEffect(() => {
    document.title = 'Admin · BlinkBuzz';
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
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
  if (!session) return <Shell><Login /></Shell>;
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

  return <AdminApp session={session} />;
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

function Login() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setErr('');
    const { error } = await supabase.auth.signInWithPassword({
      email: String(d.get('email')),
      password: String(d.get('password')),
    });
    setBusy(false);
    if (error) setErr(error.message);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Admin sign in</h1>
      <input name="email" type="email" required placeholder="Email" autoComplete="username" className="field" />
      <input name="password" type="password" required placeholder="Password" autoComplete="current-password" className="field" />
      {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
      <button disabled={busy} className="w-full rounded-full bg-citrus py-3 font-semibold text-night hover:bg-citrus-dark disabled:opacity-60">
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
