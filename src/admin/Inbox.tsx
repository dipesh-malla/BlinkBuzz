import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Message } from '../lib/types';
import { PageTop, btn, card } from './AdminShell';

const FILTERS = ['All', 'New', 'R&D', 'Careers', 'Replied', 'Archived'] as const;
type F = (typeof FILTERS)[number];

const tones = ['#F8D9C0', '#E2E9DF', '#DCE4F2', '#F1E0E0', '#EFE5CF', '#E6E2F3'];
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const ago = (d: string) => {
  const m = (Date.now() - new Date(d).getTime()) / 60000;
  if (m < 60) return `${Math.max(1, Math.round(m))}m`;
  if (m < 1440) return `${Math.round(m / 60)}h`;
  return `${Math.round(m / 1440)}d`;
};
const when = (d: string) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const kindLabel = (m: Message) => (m.kind === 'rnd' ? 'Research & Development' : m.kind === 'careers' ? 'Careers' : m.service || 'General question');

/** Admin → Messages: every contact-form message with the sender's details, notes and status. */
export default function Inbox({ onCount }: { onCount?: (n: number) => void }) {
  const [rows, setRows] = useState<Message[] | null>(null);
  const [f, setF] = useState<F>('All');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(500).then(({ data }) => {
      const list = (data as Message[]) ?? [];
      setRows(list);
      setSel(list.find((m) => m.status !== 'archived')?.id ?? null);
    });
  }, []);

  useEffect(() => {
    if (rows) onCount?.(rows.filter((m) => m.status === 'new').length);
  }, [rows, onCount]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows ?? []).filter((m) => {
      if (f === 'All' && m.status === 'archived') return false;
      if (f === 'New' && m.status !== 'new') return false;
      if (f === 'R&D' && m.kind !== 'rnd') return false;
      if (f === 'Careers' && m.kind !== 'careers') return false;
      if (f === 'Replied' && m.status !== 'replied') return false;
      if (f === 'Archived' && m.status !== 'archived') return false;
      return !t || [m.name, m.email, m.company, m.body, m.service].join(' ').toLowerCase().includes(t);
    });
  }, [rows, f, q]);

  const cur = rows?.find((m) => m.id === sel) ?? null;
  useEffect(() => setNote(cur?.note ?? ''), [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function update(id: string, p: Partial<Message>, text?: string) {
    setRows((rs) => rs?.map((m) => (m.id === id ? { ...m, ...p } : m)) ?? null);
    const { error } = await supabase.from('messages').update(p).eq('id', id);
    setMsg(error ? error.message : text ?? '');
    if (!error && text) setTimeout(() => setMsg(''), 2200);
  }

  async function toQuote(m: Message) {
    const summary = m.body.length >= 10 ? m.body : `${m.body} (from the contact form)`;
    const { error } = await supabase.from('quotes').insert({
      service: (m.service || 'Not sure yet').slice(0, 120), summary: summary.slice(0, 5000), budget: m.budget.slice(0, 60), timeline: m.start_when.slice(0, 60),
      name: m.name, email: m.email, phone: m.phone, company: m.company, consent: true, status: 'new',
    });
    if (error) return setMsg(error.message);
    await update(m.id, { status: 'replied', handled: true }, 'Added to Quote requests.');
  }

  async function del(m: Message) {
    if (!window.confirm(`Delete the message from ${m.name} for good? This can’t be undone.`)) return;
    const { error } = await supabase.from('messages').delete().eq('id', m.id);
    if (error) return setMsg(error.message);
    setRows((rs) => rs?.filter((x) => x.id !== m.id) ?? null);
    setSel(null);
  }

  function exportCsv() {
    const cols: (keyof Message)[] = ['created_at', 'name', 'email', 'phone', 'company', 'service', 'budget', 'start_when', 'status', 'body', 'note'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(','), ...(rows ?? []).map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `blinkbuzz-messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  if (!rows) return <p className="text-moss">Loading…</p>;
  const count = (x: F) => (x === 'All' ? rows.filter((m) => m.status !== 'archived').length : x === 'New' ? rows.filter((m) => m.status === 'new').length : null);

  return (
    <>
      <PageTop crumb="Inbox › Contact form" title="Messages">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, message…" className="h-10 w-64 rounded-[13px] border border-forest/10 bg-white px-3.5 text-[13px] outline-none focus:border-citrus" />
        <button onClick={exportCsv} disabled={!rows.length} className={btn.l}>Export CSV</button>
      </PageTop>
      {msg && <p role="status" className="mb-3 rounded-xl bg-forest px-4 py-2 text-sm text-ivory">{msg}</p>}

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_270px]">
        <div className={`${card} !p-3.5`}>
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((x) => (
              <button key={x} onClick={() => setF(x)} className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold ${f === x ? 'bg-forest text-ivory' : 'bg-[#EFEDE6] text-moss hover:text-forest'}`}>
                {x}{count(x) !== null ? ` ${count(x)}` : ''}
              </button>
            ))}
          </div>
          <ul className="mt-2 max-h-[70vh] space-y-1 overflow-y-auto">
            {list.map((m, i) => {
              const on = m.id === sel;
              return (
                <li key={m.id}>
                  <button onClick={() => setSel(m.id)} className={`grid w-full grid-cols-[36px_1fr_auto] gap-2.5 rounded-[14px] p-3 text-left ${on ? 'bg-forest text-ivory' : 'hover:bg-[#FBF8F1]'}`}>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full font-display text-xs font-bold text-forest" style={{ background: tones[i % tones.length] }}>{initials(m.name)}</span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5"><b className="truncate text-[13.5px]">{m.name}</b>{m.status === 'new' && <i className="h-[7px] w-[7px] shrink-0 rounded-full bg-citrus" />}</span>
                      <span className={`block truncate text-[12.5px] ${on ? 'text-ivory/75' : 'text-moss'}`}>{m.body}</span>
                      <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${on ? 'bg-citrus/20 text-citrus' : 'bg-[#EFEDE6] text-moss'}`}>{kindLabel(m).split(',')[0]}</span>
                    </span>
                    <span className={`text-[11.5px] ${on ? 'text-ivory/60' : 'text-moss'}`}>{ago(m.created_at)}</span>
                  </button>
                </li>
              );
            })}
            {!list.length && <li className="p-6 text-center text-sm text-moss">No messages here.</li>}
          </ul>
        </div>

        {cur ? (
          <>
            <div className={`${card} flex flex-col !p-6`}>
              <div className="flex flex-wrap items-start gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F8D9C0] font-display text-[15px] font-bold">{initials(cur.name)}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-semibold">{kindLabel(cur)}</h2>
                  <p className="text-[12.5px] text-moss">From {cur.name} · {when(cur.created_at)}{cur.source_page ? ` · sent from ${cur.source_page === '/' ? 'the home page' : cur.source_page}` : ''}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold capitalize ${cur.status === 'new' ? 'bg-citrus/15 text-citrus-dark' : cur.status === 'replied' ? 'bg-sage text-[#2E5A3E]' : 'bg-[#EFEDE6] text-moss'}`}>{cur.status}</span>
              </div>
              <p className="mt-5 whitespace-pre-line rounded-2xl bg-[#FBF8F1] px-5 py-4 text-[14px] leading-relaxed">{cur.body}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[11.5px] font-semibold text-moss">
                {cur.service && <span className="rounded-full bg-[#EFEDE6] px-2.5 py-1">Service: {cur.service}</span>}
                {cur.budget && <span className="rounded-full bg-[#EFEDE6] px-2.5 py-1">Budget: {cur.budget}</span>}
                {cur.start_when && <span className="rounded-full bg-[#EFEDE6] px-2.5 py-1">Start: {cur.start_when}</span>}
              </div>
              <p className={`mt-4 flex gap-2 rounded-2xl px-4 py-3 text-[12.5px] ${cur.notified_at ? 'bg-sage' : 'bg-citrus/10'}`}>
                {cur.notified_at ? <>✓ <span>Notification emailed at {when(cur.notified_at)}.</span></> : <>! <span>No email was sent for this message. Check Email notifications.</span></>}
              </p>
              <label className="mt-5 block text-xs font-semibold">
                Internal note <span className="font-normal text-moss">(only admins see this)</span>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== cur.note && update(cur.id, { note }, 'Note saved.')} rows={3} placeholder="e.g. Call on Monday about the timeline." className="mt-1.5 w-full rounded-xl border border-forest/10 bg-[#FBF8F1] px-3 py-2.5 text-[13.5px] font-normal outline-none focus:border-citrus" />
              </label>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <a href={`mailto:${cur.email}?subject=${encodeURIComponent(`Re: ${kindLabel(cur)}`)}&body=${encodeURIComponent(`Hi ${cur.name.split(' ')[0]},\n\n`)}`} onClick={() => cur.status === 'new' && update(cur.id, { status: 'replied', handled: true })} className={btn.o}>Reply by email</a>
                {cur.status !== 'replied' && <button onClick={() => update(cur.id, { status: 'replied', handled: true }, 'Marked as replied.')} className={btn.l}>Mark as replied</button>}
                {cur.status !== 'new' && <button onClick={() => update(cur.id, { status: 'new', handled: false }, 'Marked as new.')} className={btn.l}>Mark as new</button>}
                <button onClick={() => toQuote(cur)} className={btn.l}>Convert to quote</button>
                <span className="flex-1" />
                {cur.status !== 'archived' ? <button onClick={() => update(cur.id, { status: 'archived', handled: true }, 'Archived.')} className={btn.l}>Archive</button> : <button onClick={() => del(cur)} className={`${btn.l} !text-[#B3412E]`}>Delete</button>}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-2 xl:col-span-1">
              <div className={card}>
                <h3 className="font-display text-[17px] font-semibold">Contact person</h3>
                <dl className="mt-2 text-[13px]">
                  {([
                    ['Name', <b key="n">{cur.name}</b>],
                    ['Email', <a key="e" className="break-all text-citrus-dark underline-offset-2 hover:underline" href={`mailto:${cur.email}`}>{cur.email}</a>],
                    ['Phone', cur.phone ? <a key="p" href={`tel:${cur.phone.replace(/\s/g, '')}`}>{cur.phone}</a> : null],
                    ['Company', cur.company || null],
                    ['Role', cur.role || null],
                    ['Location', cur.location || null],
                    ['Consent', cur.consent ? '✓ Agreed to be contacted' : 'Not given'],
                  ] as [string, React.ReactNode][]).filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[84px_minmax(0,1fr)] gap-2 border-b border-forest/[.08] py-2.5"><dt className="text-moss">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => { navigator.clipboard?.writeText(cur.email); setMsg('Email copied.'); setTimeout(() => setMsg(''), 1600); }} className={`${btn.d} ${btn.sm} flex-1 justify-center`}>Copy email</button>
                  {cur.phone && <a href={`tel:${cur.phone.replace(/\s/g, '')}`} className={`${btn.l} ${btn.sm} flex-1 justify-center`}>Call</a>}
                </div>
              </div>
              <div className={card}>
                <h3 className="font-display text-[17px] font-semibold">History with {cur.name.split(' ')[0]}</h3>
                <ul className="mt-2 space-y-2.5 text-[12.5px]">
                  {rows.filter((m) => m.email.toLowerCase() === cur.email.toLowerCase()).map((m) => (
                    <li key={m.id} className="grid grid-cols-[10px_1fr] gap-2.5">
                      <span className={`mt-1.5 h-2 w-2 rounded-full ${m.id === cur.id ? 'bg-citrus' : 'bg-[#9DB3A2]'}`} />
                      <button onClick={() => setSel(m.id)} className="text-left">{kindLabel(m)}<span className="block text-moss">{when(m.created_at)}</span></button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <div className={`${card} text-moss lg:col-span-1 xl:col-span-2`}>{rows.length ? 'Pick a message to read it.' : 'No messages yet. They appear here as soon as someone uses the contact form.'}</div>
        )}
      </div>
    </>
  );
}
