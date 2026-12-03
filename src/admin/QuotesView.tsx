import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Quote } from '../lib/types';

const STAGES: Quote['status'][] = ['new', 'contacted', 'proposal', 'won', 'lost'];
const label: Record<Quote['status'], string> = { new: 'New', contacted: 'Contacted', proposal: 'Proposal sent', won: 'Won', lost: 'Lost' };

/** Quote requests in one place, each with a status (shared enquiry inbox). */
export default function QuotesView() {
  const [rows, setRows] = useState<Quote[] | null>(null);
  const [stage, setStage] = useState<Quote['status'] | 'all'>('all');

  useEffect(() => {
    supabase.from('quotes').select('*').order('created_at', { ascending: false }).limit(300).then(({ data }) => setRows((data as Quote[]) ?? []));
  }, []);

  async function setStatus(q: Quote, status: Quote['status']) {
    setRows((rs) => rs?.map((x) => (x.id === q.id ? { ...x, status } : x)) ?? null);
    await supabase.from('quotes').update({ status }).eq('id', q.id);
  }

  if (!rows) return <p className="text-moss">Loading…</p>;
  const list = stage === 'all' ? rows : rows.filter((q) => q.status === stage);

  function exportCsv() {
    const cols: (keyof Quote)[] = ['created_at', 'status', 'service', 'name', 'email', 'phone', 'company', 'budget', 'timeline', 'summary'];
    const csv = [cols.join(','), ...rows!.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'blinkbuzz-quotes.csv';
    a.click();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">Quote requests</h2>
          <p className="mt-1 text-sm text-moss">{rows.filter((q) => q.status === 'new').length} new. Each one is also emailed to the service lead and the main inbox.</p>
        </div>
        <button onClick={exportCsv} disabled={!rows.length} className="rounded-full border border-forest/20 px-4 py-2 text-sm font-semibold disabled:opacity-40">Export CSV</button>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {(['all', ...STAGES] as const).map((s) => (
          <button key={s} onClick={() => setStage(s)} className={`rounded-full px-4 py-1.5 text-sm ${stage === s ? 'bg-forest text-ivory' : 'bg-white'}`}>
            {s === 'all' ? 'All' : label[s]} <span className="opacity-60">{s === 'all' ? rows.length : rows.filter((q) => q.status === s).length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-6 space-y-3">
        {list.map((q) => (
          <li key={q.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-forest/5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-semibold">{q.service || 'Not sure yet'}</p>
                <p className="text-sm text-moss">{q.name}{q.company ? ` · ${q.company}` : ''} · <a className="underline" href={`mailto:${q.email}?subject=${encodeURIComponent('Your BlinkBuzz quote request')}`}>{q.email}</a>{q.phone ? ` · ${q.phone}` : ''}</p>
              </div>
              <select value={q.status} onChange={(e) => setStatus(q, e.target.value as Quote['status'])} className="rounded-full border border-forest/15 bg-ivory px-3 py-1.5 text-sm" aria-label="Status">
                {STAGES.map((s) => <option key={s} value={s}>{label[s]}</option>)}
              </select>
            </div>
            <p className="mt-3 text-sm"><span className="text-moss">Budget</span> {q.budget} · <span className="text-moss">Start</span> {q.timeline} · <span className="text-moss">Sent</span> {new Date(q.created_at).toLocaleString()}</p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{q.summary}</p>
          </li>
        ))}
        {list.length === 0 && <li className="rounded-2xl border border-dashed border-forest/20 p-8 text-center text-moss">No quote requests here.</li>}
      </ul>
    </div>
  );
}
