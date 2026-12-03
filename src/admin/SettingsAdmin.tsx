import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Card, Pill, Toggle, fnError } from './kit';
import NotifyBox from './NotifyBox';
import IntegrationsCard from './IntegrationsCard';

type Cfg = { notify_email: string; smtp_user: string; from_email: string; sender_name: string; auto_reply: boolean };
type Status = { configured: boolean; gmail: boolean; passwordSet: boolean } | null;

const validEmail = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e.trim());

/** Admin → Settings: email notifications and the Gmail account that sends them. */
export default function SettingsAdmin() {
  const [c, setC] = useState<Cfg | null>(null);
  const [saved, setSaved] = useState<Cfg | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState<'' | 'save' | 'pw'>('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const check = () =>
    supabase.functions
      .invoke('notify', { body: { kind: 'check' } })
      .then(({ data }) => setStatus(data?.ok ? (data as Status) : { configured: false, gmail: false, passwordSet: false }))
      .catch(() => setStatus({ configured: false, gmail: false, passwordSet: false }));

  useEffect(() => {
    supabase.from('email_settings').select('notify_email, smtp_user, from_email, sender_name, auto_reply').eq('id', 1).single().then(({ data }) => {
      setC(data as Cfg);
      setSaved(data as Cfg);
    });
    check();
  }, []);

  if (!c || !saved) return <p className="text-moss">Loading…</p>;
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setC({ ...c, [k]: v });
  const dirty = (['smtp_user', 'from_email', 'sender_name', 'auto_reply'] as const).some((k) => c[k] !== saved[k]);

  async function saveSender() {
    if (c!.smtp_user && !validEmail(c!.smtp_user)) return setMsg({ ok: false, text: 'Check the Gmail address.' });
    if (c!.from_email && !validEmail(c!.from_email)) return setMsg({ ok: false, text: 'Check the From address.' });
    setBusy('save');
    setMsg(null);
    const patch = { smtp_user: c!.smtp_user.trim(), from_email: c!.from_email.trim(), sender_name: c!.sender_name.trim() || 'BlinkBuzz', auto_reply: c!.auto_reply };
    const { error } = await supabase.from('email_settings').update(patch).eq('id', 1);
    setBusy('');
    if (error) return setMsg({ ok: false, text: error.message });
    setSaved({ ...saved!, ...patch });
    setMsg({ ok: true, text: 'Saved.' });
    check();
  }

  async function savePassword(value: string) {
    setBusy('pw');
    setMsg(null);
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'set_password', password: value } });
    setBusy('');
    if (!data?.ok) return setMsg({ ok: false, text: await fnError(data, error) });
    setPw('');
    setMsg({ ok: true, text: value ? 'App password saved. Send a test email to check it.' : 'App password removed.' });
    check();
  }

  const ready = !!status?.gmail;

  return (
    <div className="max-w-4xl space-y-6">
      <IntegrationsCard />

      <Card title="Email me new messages" note="Contact messages and quote requests are saved in the admin and emailed here. Quote requests also go to the service lead set on each service (Services tab).">
        <NotifyBox />
      </Card>

      <Card
        title="Gmail sender"
        pill={status === null ? null : ready ? <Pill tone="on">Connected</Pill> : <Pill tone="warn">Needs setup</Pill>}
        note="The Gmail account the website sends from. It's the same setup as the Prayogya site: a Gmail login plus a 16-letter app password."
      >
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Gmail account</span>
              <input className="field" type="email" placeholder="info.blinkbuzz@gmail.com" value={c.smtp_user} onChange={(e) => set('smtp_user', e.target.value)} />
            </label>
            <div>
              <span className="mb-1.5 block text-sm font-medium">
                App password{' '}
                {status?.passwordSet ? <span className="ml-1 text-xs font-semibold text-forest">✓ saved</span> : <span className="ml-1 text-xs font-semibold text-citrus-dark">not set</span>}
              </span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    className="field pr-11 font-mono tracking-wider"
                    type={show ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={status?.passwordSet ? '•••• •••• •••• ••••' : 'abcd efgh ijkl mnop'}
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                  />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-moss hover:text-forest" aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                      {show && <path d="M4 4l16 16" />}
                    </svg>
                  </button>
                </div>
                <button className="shrink-0 rounded-xl bg-forest px-4 text-sm font-semibold text-ivory disabled:opacity-50" disabled={!pw.trim() || busy === 'pw'} onClick={() => savePassword(pw)}>
                  {busy === 'pw' ? 'Saving…' : 'Save'}
                </button>
              </div>
              <span className="mt-1 block text-xs text-moss">
                Write-only: once saved it can't be read back, not even here.{' '}
                {status?.passwordSet && (
                  <button type="button" className="underline" onClick={() => savePassword('')}>
                    Remove
                  </button>
                )}
              </span>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Send from</span>
              <input className="field" type="email" placeholder="info@blinkbuzz.com.np" value={c.from_email} onChange={(e) => set('from_email', e.target.value)} />
              <span className="mt-1 block text-xs text-moss">The Gmail account itself, or an address added in Gmail → Settings → Accounts → “Send mail as”.</span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Sender name</span>
              <input className="field" value={c.sender_name} onChange={(e) => set('sender_name', e.target.value)} />
            </label>
          </div>

          <div className="rounded-2xl bg-ivory p-4">
            <Toggle on={c.auto_reply} onChange={(v) => set('auto_reply', v)} title="Send visitors an acknowledgement" hint="A short “we've received your request” email with a copy of what they sent. Required by the website brief: keep it on." />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button className="rounded-full bg-citrus px-6 py-3 text-sm font-semibold text-forest hover:bg-citrus-dark disabled:opacity-50" onClick={saveSender} disabled={!dirty || busy === 'save'}>
              {busy === 'save' ? 'Saving…' : 'Save sender settings'}
            </button>
            {msg && <p className={`text-sm ${msg.ok ? 'text-forest' : 'text-red-700'}`} role="status">{msg.text}</p>}
          </div>

          <details className="rounded-2xl border border-forest/10 p-4 text-sm">
            <summary className="cursor-pointer font-medium">Where do I get the app password?</summary>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-forest/80">
              <li>Sign in to Google as <b>{c.smtp_user || 'the Gmail account above'}</b>.</li>
              <li>Open <a className="underline" href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">myaccount.google.com/apppasswords</a> (2-Step Verification must be on).</li>
              <li>Create one named “BlinkBuzz website” and copy the 16 letters here. You can reuse the one the Prayogya site uses.</li>
            </ol>
          </details>
        </div>
      </Card>
    </div>
  );
}
