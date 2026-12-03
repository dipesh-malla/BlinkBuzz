import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { fnError } from './kit';

/** "Email me new messages at …" with Save and Send test email, as on the Prayogya admin. */
export default function NotifyBox({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState('');
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabase.from('email_settings').select('notify_email').eq('id', 1).maybeSingle().then(({ data }) => {
      setValue(data?.notify_email ?? '');
      setSaved(data?.notify_email ?? '');
    });
    supabase.functions
      .invoke('notify', { body: { kind: 'check' } })
      .then(({ data }) => setConfigured(!!data?.configured))
      .catch(() => setConfigured(false));
  }, []);

  const list = value.split(/[,;\s]+/).filter(Boolean);
  const ok = list.every((e) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e));

  async function save() {
    if (!ok) return setMsg({ ok: false, text: 'Check the email address.' });
    const v = list.join(', ');
    const { error } = await supabase.from('email_settings').update({ notify_email: v }).eq('id', 1);
    if (error) return setMsg({ ok: false, text: error.message });
    setValue(v);
    setSaved(v);
    setMsg({ ok: true, text: 'Saved.' });
  }

  async function test() {
    setTesting(true);
    setMsg(null);
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'test' } });
    setTesting(false);
    if (data?.ok) return setMsg({ ok: true, text: `Test email sent to ${data.to.join(', ')}. Check the inbox (and Spam).` });
    setMsg({ ok: false, text: await fnError(data, error) });
  }

  return (
    <div className={compact ? 'mb-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-forest/5' : ''}>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Email new messages to (separate several with commas)</span>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input className="field" type="text" inputMode="email" placeholder="blinkbuzz0@gmail.com" value={value} onChange={(e) => setValue(e.target.value)} />
          <button className="shrink-0 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-ivory disabled:opacity-50" onClick={save} disabled={value === saved}>
            Save
          </button>
          <button className="shrink-0 rounded-xl border border-forest/20 px-5 py-3 text-sm font-semibold hover:border-forest/50 disabled:opacity-50" onClick={test} disabled={!saved || testing || configured === false}>
            {testing ? 'Sending…' : 'Send test email'}
          </button>
        </div>
      </label>
      <p className="mt-2 text-[13px] text-moss">
        {configured === null
          ? 'Checking email setup…'
          : configured
            ? saved
              ? `New messages are emailed to ${saved}. Reply to one to answer the visitor directly.`
              : 'Email sending is ready: add an address above.'
            : 'Email sending isn’t switched on yet: add the Gmail app password in Settings → Gmail sender. Messages still save here.'}
      </p>
      {msg && <p className={`mt-1 text-[13px] ${msg.ok ? 'text-forest' : 'text-red-700'}`}>{msg.text}</p>}
    </div>
  );
}
