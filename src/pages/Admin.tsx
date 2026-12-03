import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseReady } from '../lib/supabase';
import Logo from '../components/Logo';
import SettingsEditor from '../admin/SettingsEditor';
import ListEditor from '../admin/ListEditor';
import MessagesView from '../admin/MessagesView';
import EmailSettings from '../admin/EmailSettings';

const tabs = ['Messages', 'Site', 'Services', 'Projects', 'Team', 'Email'] as const;
type Tab = (typeof tabs)[number];

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState<Tab>('Messages');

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
      <header className="bg-night text-ivory">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <a href="/"><Logo /></a>
            <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sage">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-ivory/60 sm:inline">{session.user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="rounded-full border border-ivory/25 px-4 py-1.5 hover:border-ivory/60">Sign out</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 sm:px-8">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${tab === t ? 'bg-ivory text-night' : 'text-ivory/70 hover:text-ivory'}`}>
              {t}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {tab === 'Messages' && <MessagesView />}
        {tab === 'Site' && <SettingsEditor />}
        {tab === 'Email' && <EmailSettings />}
        {tab === 'Services' && (
          <ListEditor
            table="services"
            title="Services"
            hint="Only published services appear on the site. The first two get the large cards."
            fields={[
              { key: 'title', label: 'Title', type: 'text', required: true },
              { key: 'summary', label: 'Summary', type: 'textarea' },
              { key: 'items', label: "What's included", type: 'list' },
              { key: 'icon', label: 'Icon', type: 'icon' },
            ]}
            blank={{ title: 'New service', summary: '', icon: 'spark', items: [], published: false }}
          />
        )}
        {tab === 'Projects' && (
          <ListEditor
            table="projects"
            title="Projects"
            hint="The featured project gets the large card and the hero button."
            fields={[
              { key: 'name', label: 'Name', type: 'text', required: true },
              { key: 'tagline', label: 'Tagline', type: 'text' },
              { key: 'summary', label: 'Summary', type: 'textarea' },
              { key: 'url', label: 'Website URL', type: 'url' },
              { key: 'status', label: 'Status', type: 'select', options: ['live', 'upcoming', 'past'] },
              { key: 'featured', label: 'Featured', type: 'checkbox' },
              { key: 'image_url', label: 'Image', type: 'image' },
            ]}
            blank={{ name: 'New project', tagline: '', summary: '', status: 'upcoming', featured: false, published: false }}
          />
        )}
        {tab === 'Team' && (
          <ListEditor
            table="team_members"
            title="Team"
            hint="The Team section only shows once at least one member is published."
            fields={[
              { key: 'name', label: 'Name', type: 'text', required: true },
              { key: 'role', label: 'Role', type: 'text' },
              { key: 'bio', label: 'Short bio', type: 'textarea' },
              { key: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
              { key: 'photo_url', label: 'Photo', type: 'image' },
            ]}
            blank={{ name: 'New member', role: '', bio: '', published: false }}
          />
        )}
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
