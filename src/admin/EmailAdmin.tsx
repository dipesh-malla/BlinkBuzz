import { useEffect, useState, type KeyboardEvent } from 'react';
import { supabase } from '../lib/supabase';
import { fnError } from './kit';
import { PageTop, btn, card } from './AdminShell';

type FormCfg = { on: boolean; to: string };
type Cfg = {
  recipients: string[];
  forms: Record<string, FormCfg>;
  auto_reply: boolean;
  auto_reply_subject: string;
  auto_reply_body: string;
  smtp_user: string;
  from_email: string;
  sender_name: string;
};
type Log = { id: number; kind: string; subject: string; to_addr: string; ok: boolean; detail: string; created_at: string };
type Status = { configured: boolean; gmail: boolean; passwordSet: boolean } | null;

const FORMS: { key: string; title: string; text: string }[] = [
  { key: 'contact', title: 'Contact form', text: 'Name, email, service, budget and message' },
  { key: 'quote', title: 'Quote requests', text: 'From the quote page and “Convert to quote”' },
  { key: 'rnd', title: 'Research & Development enquiries', text: 'Contact form messages about R&D only' },
  { key: 'testimonial', title: 'Testimonial submissions', text: '“Share your experience” on the home page' },
  { key: 'newsletter', title: 'Newsletter sign-ups', text: 'One email per new subscriber' },
];
const valid = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e.trim());
const field = 'w-full rounded-xl border border-forest/10 bg-[#FBF8F1] px-3 py-2.5 text-[13.5px] outline-none focus:border-citrus';
const dfield = 'w-full rounded-xl border border-ivory/15 bg-ivory/[.06] px-3 py-2.5 text-[13.5px] text-ivory outline-none placeholder:text-ivory/35 focus:border-citrus';

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-[23px] w-10 shrink-0 rounded-full transition-colors ${on ? 'bg-forest' : 'bg-[#D9D6CC]'}`}>
      <span className={`absolute top-[3px] h-[17px] w-[17px] rounded-full shadow transition-all ${on ? 'left-5 bg-citrus' : 'left-[3px] bg-white'}`} />
    </button>
  );
}

/** Admin → Email notifications: who receives what, the auto-reply, and the Gmail account that sends it all. */
export default function EmailAdmin() {
  const [c, setC] = useState<Cfg | null>(null);
  const [saved, setSaved] = useState('');
  const [status, setStatus] = useState<Status>(null);
  const [log, setLog] = useState<Log[]>([]);
  const [add, setAdd] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const check = () =>
    supabase.functions.invoke('notify', { body: { kind: 'check' } })
      .then(({ data }) => setStatus(data?.ok ? (data as Status) : { configured: false, gmail: false, passwordSet: false }))
      .catch(() => setStatus({ configured: false, gmail: false, passwordSet: false }));
  const loadLog = () => supabase.from('email_log').select('*').order('created_at', { ascending: false }).limit(12).then(({ data }) => setLog((data as Log[]) ?? []));

  useEffect(() => {
    supabase.from('email_settings').select('recipients, forms, auto_reply, auto_reply_subject, auto_reply_body, smtp_user, from_email, sender_name').eq('id', 1).single().then(({ data, error }) => {
      if (error) return setMsg({ ok: false, text: error.message });
      const d = data as Cfg;
      const v = { ...d, recipients: d.recipients ?? [], forms: Object.fromEntries(FORMS.map((f) => [f.key, d.forms?.[f.key] ?? { on: f.key !== 'newsletter', to: 'all' }])) };
      setC(v);
      setSaved(JSON.stringify(v));
    });
    check();
    loadLog();
  }, []);

  if (!c) return <p className="text-moss">{msg?.text ?? 'Loading…'}</p>;
  const dirty = JSON.stringify(c) !== saved;
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setC({ ...c, [k]: v });
  const allOff = !c.recipients.length;

  function addRecipient() {
    const e = add.trim().toLowerCase();
    if (!e) return;
    if (!valid(e)) return setMsg({ ok: false, text: 'That email address doesn’t look right.' });
    if (c!.recipients.includes(e)) return setAdd('');
    if (c!.recipients.length >= 5) return setMsg({ ok: false, text: 'Up to 5 addresses.' });
    set('recipients', [...c!.recipients, e]);
    setAdd('');
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addRecipient();
    }
  };

  async function save() {
    if (c!.smtp_user && !valid(c!.smtp_user)) return setMsg({ ok: false, text: 'Check the Gmail address.' });
    if (c!.from_email && !valid(c!.from_email)) return setMsg({ ok: false, text: 'Check the “Send from” address.' });
    setBusy('save');
    const patch = { ...c!, notify_email: c!.recipients[0] ?? '', smtp_user: c!.smtp_user.trim(), from_email: c!.from_email.trim(), sender_name: c!.sender_name.trim() || 'Blink Buzz Creation' };
    const { error } = await supabase.from('email_settings').update(patch).eq('id', 1);
    setBusy('');
    if (error) return setMsg({ ok: false, text: error.message });
    setSaved(JSON.stringify(c));
    setMsg({ ok: true, text: 'Settings saved.' });
    check();
  }

  async function savePassword(value: string) {
    setBusy('pw');
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'set_password', password: value } });
    setBusy('');
    if (!data?.ok) return setMsg({ ok: false, text: await fnError(data, error) });
    setPw('');
    setMsg({ ok: true, text: value ? 'App password saved. Send a test email to check it.' : 'App password removed.' });
    check();
  }

  async function test() {
    if (dirty) await save();
    setBusy('test');
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'test' } });
    setBusy('');
    loadLog();
    if (!data?.ok) return setMsg({ ok: false, text: await fnError(data, error) });
    setMsg({ ok: true, text: `Test email sent to ${(data.to as string[]).join(', ')}. Check the inbox (and spam).` });
  }

  const connected = status?.gmail;
  return (
    <>
      <PageTop crumb="Settings › Email" title="Email notifications">
        <button onClick={test} disabled={!!busy || allOff} className={btn.d}>{busy === 'test' ? 'Sending…' : 'Send test email'}</button>
        <button onClick={save} disabled={!dirty || !!busy} className={btn.o}>{busy === 'save' ? 'Saving…' : 'Save settings'}</button>
      </PageTop>
      {msg && <p role="status" className={`mb-4 rounded-xl px-4 py-2.5 text-sm ${msg.ok ? 'bg-forest text-ivory' : 'bg-[#B3412E] text-white'}`}>{msg.text}</p>}

      <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          <div className={card}>
            <h2 className="font-display text-[17px] font-semibold">Receive emails</h2>
            <p className="text-[12.5px] text-moss">Where new messages, quotes and sign-ups are sent.</p>
            <p className="mb-1.5 mt-4 text-xs font-semibold">Send notifications to</p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-forest/10 bg-[#FBF8F1] p-2">
              {c.recipients.map((r, i) => (
                <span key={r} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${i === 0 ? 'bg-forest text-ivory' : 'bg-[#EFEDE6]'}`}>
                  {r}<button onClick={() => set('recipients', c.recipients.filter((x) => x !== r))} aria-label={`Remove ${r}`} className="opacity-70 hover:opacity-100">×</button>
                </span>
              ))}
              <input value={add} onChange={(e) => setAdd(e.target.value)} onKeyDown={onKey} onBlur={addRecipient} placeholder={c.recipients.length ? 'Add another email…' : 'blinkbuzz0@gmail.com'} className="min-w-[180px] flex-1 bg-transparent px-1.5 py-1 text-[13px] outline-none" />
            </div>
            <p className="mt-1 text-[11.5px] text-moss">Press Enter after each address. The first one is the main inbox.</p>

            <p className="mt-5 text-[13px] font-semibold">What to send, and to whom</p>
            {FORMS.map((f) => {
              const v = c.forms[f.key];
              return (
                <div key={f.key} className="grid items-center gap-3 border-b border-forest/[.08] py-3 sm:grid-cols-[1fr_210px_40px]">
                  <div><b className="text-[13px]">{f.title}</b><p className="text-[12px] text-moss">{f.text}</p></div>
                  <select value={v.to} onChange={(e) => set('forms', { ...c.forms, [f.key]: { ...v, to: e.target.value } })} className={`${field} !py-2 text-[12.5px]`} disabled={!v.on}>
                    <option value="all">All recipients</option>
                    {c.recipients.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <Switch on={v.on} onChange={(on) => set('forms', { ...c.forms, [f.key]: { ...v, on } })} label={`Email for ${f.title}`} />
                </div>
              );
            })}
          </div>

          <div className={card}>
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="font-display text-[17px] font-semibold">Auto-reply to the sender</h2><p className="text-[12.5px] text-moss">Sent to the person who filled in the form, from your Gmail.</p></div>
              <Switch on={c.auto_reply} onChange={(v) => set('auto_reply', v)} label="Auto-reply" />
            </div>
            <label className="mt-4 block text-xs font-semibold">Subject<input className={`${field} mt-1.5 font-normal`} value={c.auto_reply_subject} onChange={(e) => set('auto_reply_subject', e.target.value)} disabled={!c.auto_reply} /></label>
            <label className="mt-3 block text-xs font-semibold">Message<textarea className={`${field} mt-1.5 font-normal`} rows={5} value={c.auto_reply_body} onChange={(e) => set('auto_reply_body', e.target.value)} disabled={!c.auto_reply} /></label>
            <p className="mt-1 text-[11.5px] text-moss">Write <code className="rounded bg-sage px-1">{'{{name}}'}</code> for their first name. A copy of their message is added below your text.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-[22px] bg-forest p-5 text-ivory">
            <div aria-hidden className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-ivory/10" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold">Sending account</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${connected ? 'bg-[#9ED6AA]/15 text-[#9ED6AA]' : 'bg-citrus/20 text-citrus'}`}>{status === null ? 'Checking…' : connected ? '● Connected' : '● Needs setup'}</span>
            </div>
            <p className="mt-1 text-[12.5px] text-ivory/65">Same Gmail setup as the Prayogya site.</p>
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold">Gmail account that sends<input className={`${dfield} mt-1.5 font-normal`} value={c.smtp_user} onChange={(e) => set('smtp_user', e.target.value)} placeholder="you@gmail.com" /></label>
              <label className="block text-xs font-semibold">Send from<input className={`${dfield} mt-1.5 font-normal`} value={c.from_email} onChange={(e) => set('from_email', e.target.value)} placeholder="Leave empty to use the Gmail address" /></label>
              <label className="block text-xs font-semibold">Sender name<input className={`${dfield} mt-1.5 font-normal`} value={c.sender_name} onChange={(e) => set('sender_name', e.target.value)} /></label>
              <div>
                <p className="text-xs font-semibold">Gmail app password</p>
                <div className="mt-1.5 flex gap-2">
                  <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={status?.passwordSet ? '•••• •••• •••• ••••  (saved)' : '16 letters from Google'} className={dfield} />
                  <button onClick={() => savePassword(pw)} disabled={!pw || busy === 'pw'} className={`${btn.o} shrink-0`}>{status?.passwordSet ? 'Replace' : 'Save'}</button>
                </div>
                <p className="mt-1.5 text-[11.5px] text-ivory/55">
                  Saved securely. It can be replaced but is never shown again. Create one at Google Account → Security → App passwords.
                  {status?.passwordSet && <> <button onClick={() => window.confirm('Remove the saved app password? Emails will stop until you add a new one.') && savePassword('')} className="underline">Remove</button></>}
                </p>
              </div>
            </div>
          </div>

          <div className={card}>
            <div className="flex items-center justify-between"><h2 className="font-display text-[17px] font-semibold">Recent deliveries</h2><button onClick={loadLog} className="text-xs text-moss underline">Refresh</button></div>
            <ul className="mt-2 text-[12.5px]">
              {log.map((l) => (
                <li key={l.id} className="grid grid-cols-[16px_1fr_auto] items-start gap-2.5 border-b border-forest/[.08] py-2.5">
                  <span className={`font-bold ${l.ok ? 'text-[#2E7A4B]' : 'text-[#C0582F]'}`}>{l.ok ? '✓' : '!'}</span>
                  <div className="min-w-0"><span className="block truncate">{l.subject}</span><span className="block truncate text-moss">{l.ok ? `to ${l.to_addr}` : l.detail || 'Not delivered'}</span></div>
                  <span className="whitespace-nowrap text-moss">{new Date(l.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </li>
              ))}
              {!log.length && <li className="py-6 text-center text-moss">Nothing sent yet. Send a test email to check the setup.</li>}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
