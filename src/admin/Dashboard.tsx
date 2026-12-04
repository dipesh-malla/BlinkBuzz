import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { SECTION_META, type HomeSection } from '../lib/home';
import type { Message } from '../lib/types';
import { PageTop, btn, card } from './AdminShell';
import { fnError } from './kit';

type Stats = { newMsgs: number; oldMsgs: number; quotes: number; subs: number; subsMonth: number; latest: Message[]; sections: HomeSection[]; lastSent: string | null; failed: number; recipients: string[]; autoReply: boolean };
const tones = ['#F8D9C0', '#E2E9DF', '#DCE4F2', '#EFE5CF', '#F1E0E0'];
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export default function Dashboard({ name }: { name: string }) {
  const [s, setS] = useState<Stats | null>(null);
  const [gmail, setGmail] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const dayAgo = new Date(Date.now() - 864e5).toISOString();
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
    const week = new Date(Date.now() - 7 * 864e5).toISOString();
    Promise.all([
      supabase.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'new').lt('created_at', dayAgo),
      supabase.from('quotes').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      supabase.from('subscribers').select('id', { count: 'exact', head: true }),
      supabase.from('subscribers').select('id', { count: 'exact', head: true }).gte('created_at', monthStart),
      supabase.from('messages').select('*').neq('status', 'archived').order('created_at', { ascending: false }).limit(5),
      supabase.from('home_sections').select('key, kind, position, visible, removed_at, content').is('removed_at', null).order('position'),
      supabase.from('email_log').select('created_at, ok').eq('ok', true).order('created_at', { ascending: false }).limit(1),
      supabase.from('email_log').select('id', { count: 'exact', head: true }).eq('ok', false).gte('created_at', week),
      supabase.from('email_settings').select('recipients, auto_reply').eq('id', 1).single(),
    ]).then(([a, b, c, d, e, f, g, h, i, j]) => setS({
      newMsgs: a.count ?? 0, oldMsgs: b.count ?? 0, quotes: c.count ?? 0, subs: d.count ?? 0, subsMonth: e.count ?? 0,
      latest: (f.data as Message[]) ?? [], sections: (g.data as HomeSection[]) ?? [],
      lastSent: (h.data?.[0] as { created_at: string } | undefined)?.created_at ?? null, failed: i.count ?? 0,
      recipients: (j.data as { recipients: string[] } | null)?.recipients ?? [], autoReply: !!(j.data as { auto_reply: boolean } | null)?.auto_reply,
    }));
    supabase.functions.invoke('notify', { body: { kind: 'check' } }).then(({ data }) => setGmail(!!data?.gmail)).catch(() => setGmail(false));
  }, []);

  async function test() {
    setMsg('Sending…');
    const { data, error } = await supabase.functions.invoke('notify', { body: { kind: 'test' } });
    setMsg(data?.ok ? `Test email sent to ${(data.to as string[]).join(', ')}.` : await fnError(data, error));
  }

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  if (!s) return <p className="text-moss">Loading…</p>;
  const live = s.sections.filter((x) => x.visible);
  const hidden = s.sections.filter((x) => !x.visible);
  const on = gmail && s.recipients.length > 0;

  return (
    <>
      <PageTop crumb={new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })} title={`${hello}${name ? `, ${name.split(' ')[0]}` : ''}`}>
        <Link to="/admin/insights" className={btn.o}>+ New insight</Link>
      </PageTop>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/admin/messages" className="relative overflow-hidden rounded-[22px] bg-forest p-5 text-ivory">
          <div aria-hidden className="absolute -right-10 -top-10 h-36 w-36 rounded-full border border-ivory/10" />
          <p className="text-[12.5px] text-ivory/65">New messages</p>
          <p className="mt-2 font-display text-[40px] font-bold leading-none">{s.newMsgs}</p>
          <p className="mt-2 text-xs text-ivory/65">{s.oldMsgs ? <><span className="text-citrus">●</span> {s.oldMsgs} waiting more than a day</> : 'All caught up within a day'}</p>
        </Link>
        <Link to="/admin/quotes" className={card}><p className="text-[12.5px] text-moss">Open quote requests</p><p className="mt-2 font-display text-[40px] font-bold leading-none">{s.quotes}</p><p className="mt-2 text-xs text-moss">New and not yet contacted</p></Link>
        <Link to="/admin/subscribers" className={card}><p className="text-[12.5px] text-moss">Newsletter subscribers</p><p className="mt-2 font-display text-[40px] font-bold leading-none">{s.subs}</p><p className="mt-2 text-xs text-moss"><b className="text-[#2E7A4B]">+{s.subsMonth}</b> this month</p></Link>
        <Link to="/admin/sections" className={card}><p className="text-[12.5px] text-moss">Home page sections live</p><p className="mt-2 font-display text-[40px] font-bold leading-none">{live.length}<span className="text-xl text-moss"> / {s.sections.length}</span></p><p className="mt-2 truncate text-xs text-moss">{hidden.length ? `Hidden: ${hidden.map((x) => SECTION_META[x.kind].name).join(', ')}` : 'Everything is showing'}</p></Link>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className={card}>
          <div className="flex items-center justify-between"><h2 className="font-display text-[17px] font-semibold">Latest from the contact form</h2><Link to="/admin/messages" className={`${btn.l} ${btn.sm}`}>Open inbox →</Link></div>
          <ul className="mt-2">
            {s.latest.map((m, i) => (
              <li key={m.id}>
                <Link to="/admin/messages" className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3.5 border-t border-forest/[.08] py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full font-display text-xs font-bold" style={{ background: tones[i % tones.length] }}>{initials(m.name)}</span>
                  <span className="min-w-0"><b className="text-[13.5px]">{m.name}</b> <span className="text-[12.5px] text-moss">· {m.email}</span><span className="block truncate text-[12.5px] text-moss">{m.body}</span></span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold capitalize ${m.status === 'new' ? 'bg-citrus/15 text-citrus-dark' : 'bg-sage text-[#2E5A3E]'}`}>{m.status}</span>
                </Link>
              </li>
            ))}
            {!s.latest.length && <li className="border-t border-forest/[.08] py-8 text-center text-sm text-moss">No messages yet. New ones show up here as they arrive.</li>}
          </ul>
        </div>
        <div className="space-y-4">
          <div className="rounded-[22px] bg-sage p-5">
            <div className="flex items-center justify-between"><h2 className="font-display text-[17px] font-semibold">Email notifications</h2><span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${on ? 'bg-white text-[#2E5A3E]' : 'bg-citrus/20 text-citrus-dark'}`}>{gmail === null ? '…' : on ? '● On' : '● Needs setup'}</span></div>
            <p className="mt-2 text-[13px]">{s.recipients.length ? <>New messages are emailed to <b>{s.recipients.join(', ')}</b>.</> : 'No address set yet, so nobody is notified.'}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-moss">
              <span>Last sent <b className="text-forest">{s.lastSent ? new Date(s.lastSent).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'never'}</b></span>
              <span>Failed this week <b className="text-forest">{s.failed}</b></span>
              <span>Auto-reply <b className="text-forest">{s.autoReply ? 'On' : 'Off'}</b></span>
            </div>
            <div className="mt-4 flex gap-2"><button onClick={test} className={`${btn.d} ${btn.sm}`}>Send test email</button><Link to="/admin/email" className={`${btn.l} ${btn.sm}`}>Settings</Link></div>
            {msg && <p className="mt-2 text-xs" role="status">{msg}</p>}
          </div>
          <div className={card}>
            <div className="flex items-center justify-between"><h2 className="font-display text-[17px] font-semibold">Home page at a glance</h2><Link to="/admin/sections" className={`${btn.l} ${btn.sm}`}>Edit sections</Link></div>
            <ul className="mt-3 grid grid-cols-1 gap-x-5 text-[12.5px] sm:grid-cols-2">
              {s.sections.map((x) => (
                <li key={x.key} className="flex justify-between gap-2 border-b border-forest/[.08] py-1.5"><span className="truncate">{SECTION_META[x.kind].name}</span><span className={`shrink-0 font-semibold ${x.visible ? 'text-[#2E7A4B]' : 'text-moss'}`}>{x.visible ? '● Live' : '○ Hidden'}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
