import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseReady } from '../lib/supabase';
import Logo from '../components/Logo';
import SettingsEditor from '../admin/SettingsEditor';
import MessagesView from '../admin/MessagesView';
import BrandAdmin from '../admin/BrandAdmin';
import QuotesView from '../admin/QuotesView';
import SubscribersView from '../admin/SubscribersView';
import SeoAdmin from '../admin/SeoAdmin';
import { InsightsAdmin, ServicesAdmin, TeamAdmin, WorkAdmin } from '../admin/editors';
import SettingsAdmin from '../admin/SettingsAdmin';

const tabs = ['Quotes', 'Messages', 'Content', 'Services', 'Work', 'Insights', 'Team', 'Subscribers', 'SEO', 'Brand', 'Settings'] as const;
type Tab = (typeof tabs)[number];

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<Tab>('Quotes');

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

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-forest/10 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="/" className="flex items-center gap-3">
            <Logo tone="light" />
            <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-ivory">Admin</span>
          </a>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-moss sm:inline">{session.user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="rounded-full border border-forest/20 px-4 py-1.5 font-medium hover:border-forest/50">Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0" role="tablist" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors ${tab === t ? 'border-forest bg-forest text-ivory' : 'border-forest/15 text-forest/70 hover:text-forest'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-8">
        {tab === 'Quotes' && <QuotesView />}
        {tab === 'Messages' && <MessagesView />}
        {tab === 'Content' && <SettingsEditor />}
        {tab === 'Services' && <ServicesAdmin />}
        {tab === 'Work' && <WorkAdmin />}
        {tab === 'Insights' && <InsightsAdmin />}
        {tab === 'Team' && <TeamAdmin />}
        {tab === 'Subscribers' && <SubscribersView />}
        {tab === 'SEO' && <SeoAdmin />}
        {tab === 'Brand' && <BrandAdmin />}
        {tab === 'Settings' && <SettingsAdmin />}
        </div>
      </main>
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
