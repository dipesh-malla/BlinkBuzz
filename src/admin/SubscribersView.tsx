import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Sub = { id: string; email: string; consent_text: string; created_at: string };

/** Newsletter sign-ups with the consent they gave (FR-9). Export to your email tool as CSV. */
export default function SubscribersView() {
  const [rows, setRows] = useState<Sub[] | null>(null);
  useEffect(() => {
    supabase.from('subscribers').select('*').order('created_at', { ascending: false }).then(({ data }) => setRows((data as Sub[]) ?? []));
  }, []);
  if (!rows) return <p className="text-moss">Loading…</p>;

  const exportCsv = () => {
    const csv = ['email,subscribed_at,consent', ...rows.map((r) => `${r.email},${r.created_at},"${r.consent_text.replace(/"/g, '""')}"`)].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'blinkbuzz-subscribers.csv';
    a.click();
  };
  async function remove(s: Sub) {
    if (!window.confirm(`Remove ${s.email}? Do this when someone unsubscribes.`)) return;
    await supabase.from('subscribers').delete().eq('id', s.id);
    setRows((r) => r?.filter((x) => x.id !== s.id) ?? null);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">Newsletter subscribers</h2>
          <p className="mt-1 text-sm text-moss">{rows.length} people. Export the list into Mailchimp, Brevo or your email tool.</p>
        </div>
        <button onClick={exportCsv} disabled={!rows.length} className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory disabled:opacity-40">Export CSV</button>
      </div>
      <ul className="mt-6 divide-y divide-forest/5 rounded-2xl bg-white shadow-sm ring-1 ring-forest/5">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
            <span className="font-medium">{s.email}</span>
            <span className="flex items-center gap-4 text-moss">{new Date(s.created_at).toLocaleDateString()}<button onClick={() => remove(s)} className="text-red-700">Remove</button></span>
          </li>
        ))}
        {rows.length === 0 && <li className="p-8 text-center text-moss">No subscribers yet.</li>}
      </ul>
    </div>
  );
}
