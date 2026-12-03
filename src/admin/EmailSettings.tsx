import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Cfg = { notify_email: string; smtp_user: string; from_email: string; sender_name: string; auto_reply: boolean };
type Status = { configured: boolean; gmail: boolean; resend: boolean; passwordSet: boolean } | null;

const SECRETS_URL = 'https://supabase.com/dashboard/project/dfhllopzogzwdelcyuft/functions/secrets';

export default function EmailSettings() {
  const [c, setC] = useState<Cfg | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState<'' | 'save' | 'test'>('');

  const check = () =>
    supabase.functions.invoke('notify', { body: { kind: 'check' } }).then(({ data }) => setStatus(data?.ok ? (data as Status) : null));

  useEffect(() => {
    supabase.from('email_settings').select('*').eq('id', 1).single().then(({ data }) => setC(data as Cfg));
    check();
  }, []);

  if (!c) return <p className="text-moss">Loading…</p>;
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setC({ ...c, [k]: v });

  async function save() {
    setBusy('save');
    const { error } = await supabase.from('email_settings').update(c!).eq('id', 1);
    setBusy('');
    setMsg(error ? error.message : 'Saved.');
    check();
  }

  async function test() {
    setBusy('test');
    setMsg('');
    await supabase.from('email_settings').update(c!).eq('id', 1);
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'test' } });
    setBusy('');
    if (data?.ok) setMsg(`Test email sent to ${data.to.join(', ')}. Check the inbox (and spam).`);
    else setMsg(data?.reason ? `${data.reason}${data.detail ? ` (${data.detail})` : ''}` : error?.message ?? 'The test failed.');
  }

  const on = status?.configured;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold">Email</h2>
        <p className="mt-1 text-sm text-moss">Every contact-form message is saved under Messages and also emailed to you.</p>
      </div>

      <div className={`flex items-start gap-3 rounded-2xl p-5 ${on ? 'bg-sage' : 'bg-citrus/15'}`} role="status">
        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${on ? 'bg-forest' : 'bg-citrus'}`} />
        <div className="text-sm">
          {status === null && <p>Checking whether email is switched on…</p>}
          {status && on && <p className="font-semibold">Email is on{status.gmail ? `, sending through Gmail as ${c.smtp_user}` : ' (Resend)'}.</p>}
          {status && !on && (
            <>
              <p className="font-semibold">Email is off: the Gmail app password hasn't been added yet.</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-forest/80">
                <li>Open <a className="underline" href={SECRETS_URL} target="_blank" rel="noreferrer">Supabase → Edge Functions → Secrets</a>.</li>
                <li>Add a secret named <code className="rounded bg-white px-1">SMTP_PASSWORD</code>.</li>
                <li>Paste the 16-letter Gmail app password for <b>{c.smtp_user || 'your Gmail account'}</b> (the same one the Prayogya site uses) and save.</li>
                <li>Come back here and press <b>Send test email</b>.</li>
              </ol>
            </>
          )}
        </div>
      </div>

      <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-forest/5 sm:p-8">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Send messages to</span>
          <input className="field" value={c.notify_email} onChange={(e) => set('notify_email', e.target.value)} placeholder="blinkbuzz0@gmail.com" />
          <span className="mt-1 block text-xs text-moss">Up to five addresses, separated by commas.</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Gmail account that sends</span>
          <input className="field" value={c.smtp_user} onChange={(e) => set('smtp_user', e.target.value)} placeholder="info.blinkbuzz@gmail.com" />
          <span className="mt-1 block text-xs text-moss">The Gmail login the app password belongs to.</span>
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">From address</span>
            <input className="field" value={c.from_email} onChange={(e) => set('from_email', e.target.value)} placeholder="info@blinkbuzz.com.np" />
            <span className="mt-1 block text-xs text-moss">Must be the Gmail account itself or an address added to it under Gmail → Settings → Accounts → “Send mail as”.</span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Sender name</span>
            <input className="field" value={c.sender_name} onChange={(e) => set('sender_name', e.target.value)} />
          </label>
        </div>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 h-5 w-5 accent-[#F28A3D]" checked={c.auto_reply} onChange={(e) => set('auto_reply', e.target.checked)} />
          <span>
            <span className="block text-sm font-medium">Send the visitor a “we got your message” reply</span>
            <span className="block text-xs text-moss">Sent from the From address, with a copy of what they wrote.</span>
          </span>
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={save} disabled={!!busy} className="rounded-full bg-citrus px-6 py-3 font-semibold text-forest hover:bg-citrus-dark disabled:opacity-60">{busy === 'save' ? 'Saving…' : 'Save'}</button>
        <button onClick={test} disabled={!!busy} className="rounded-full border border-forest/20 px-6 py-3 font-semibold hover:border-forest/50 disabled:opacity-60">{busy === 'test' ? 'Sending…' : 'Send test email'}</button>
        {msg && <p className="text-sm text-moss" role="status">{msg}</p>}
      </div>
    </div>
  );
}
