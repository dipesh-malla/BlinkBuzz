import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Message } from '../lib/types';
import NotifyBox from './NotifyBox';

export default function MessagesView() {
  const [rows, setRows] = useState<Message[] | null>(null);
  const [showHandled, setShowHandled] = useState(false);

  useEffect(() => {
    supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(200).then(({ data }) => setRows((data as Message[]) ?? []));
  }, []);

  async function toggle(m: Message) {
    await supabase.from('messages').update({ handled: !m.handled }).eq('id', m.id);
    setRows((rs) => rs?.map((x) => (x.id === m.id ? { ...x, handled: !m.handled } : x)) ?? null);
  }

  if (!rows) return <p className="text-moss">Loading…</p>;
  const list = rows.filter((m) => showHandled || !m.handled);

  return (
    <div>
      <NotifyBox compact />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">Messages</h2>
          <p className="mt-1 text-sm text-moss">From the contact form. {rows.filter((m) => !m.handled).length} open.</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-[#FF851B]" checked={showHandled} onChange={(e) => setShowHandled(e.target.checked)} /> Show handled
        </label>
      </div>
      <ul className="mt-8 space-y-3">
        {list.map((m) => (
          <li key={m.id} className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-night/5 ${m.handled ? 'opacity-60' : ''}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display font-semibold">{m.kind === 'careers' && <span className="mr-2 rounded-full bg-sage px-2 py-0.5 text-xs">Careers</span>}{m.subject || 'General question'}</p>
              <time className="text-xs text-moss">{new Date(m.created_at).toLocaleString()}</time>
            </div>
            <p className="mt-1 text-sm text-moss">{m.name} · <a className="underline" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject || 'your message'))}`}>{m.email}</a></p>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
            <button onClick={() => toggle(m)} className="mt-4 text-sm font-semibold text-citrus-dark">{m.handled ? 'Mark as open' : 'Mark as handled'}</button>
          </li>
        ))}
        {list.length === 0 && <li className="rounded-2xl border border-dashed border-night/20 p-8 text-center text-moss">No messages.</li>}
      </ul>
    </div>
  );
}
