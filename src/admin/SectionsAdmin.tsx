import { useCallback, useEffect, useLayoutEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import { DEFAULTS, DEFAULT_ORDER, FIELDS, SECTION_META, withDefaults, type Field, type HomeSection, type SectionKind } from '../lib/home';
import { Section } from '../pages/Home';
import { Gradients } from '../components/sections/shared';
import ImageField from './ImageField';
import { PageTop, btn, card } from './AdminShell';

// sections whose items live in their own admin screen
const DATA_LINKS: Partial<Record<SectionKind, { to: string; label: string }>> = {
  services: { to: '/admin/services', label: 'Edit the three services and their pages in Services' },
  events: { to: '/admin/events', label: 'Add or edit events in Events (needs at least one published event to show)' },
  work: { to: '/admin/work', label: 'Choose projects in Work and case studies (featured ones show first)' },
  testimonials: { to: '/admin/testimonials', label: 'Add and approve quotes in Testimonials' },
  insights: { to: '/admin/insights', label: 'Write articles in Insights' },
  faq: { to: '/admin/faqs', label: 'Edit questions in FAQs' },
};

type Toast = { ok: boolean; text: string } | null;

/** Admin → Home page sections: reorder by dragging, hide, remove and restore, and edit each section's text with a live preview. */
export default function SectionsAdmin() {
  const site = useSiteContent();
  const [rows, setRows] = useState<HomeSection[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, any> | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const say = (t: Toast) => {
    setToast(t);
    if (t?.ok) setTimeout(() => setToast((x) => (x === t ? null : x)), 2200);
  };

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('home_sections').select('key, kind, position, visible, removed_at, content').order('position');
    if (error) return say({ ok: false, text: error.message });
    const list = (data as HomeSection[]) ?? [];
    setRows(list);
    setSel((s) => s ?? list.find((r) => !r.removed_at)?.key ?? null);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const live = rows.filter((r) => !r.removed_at).sort((a, b) => a.position - b.position);
  const removed = rows.filter((r) => r.removed_at);
  const cur = rows.find((r) => r.key === sel) ?? null;

  // a fresh draft whenever another section is picked
  useEffect(() => {
    setDraft(cur ? withDefaults(cur) : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, rows.length]);

  const saved = cur ? JSON.stringify(withDefaults(cur)) : '';
  const dirty = !!draft && JSON.stringify(draft) !== saved;

  async function persistOrder(list: HomeSection[]) {
    const next = list.map((r, i) => ({ ...r, position: i + 1 }));
    setRows((all) => [...next, ...all.filter((r) => r.removed_at)]);
    const { error } = await supabase.from('home_sections').upsert(next.map(({ key, kind, position, visible, removed_at, content }) => ({ key, kind, position, visible, removed_at, content })));
    if (error) return say({ ok: false, text: error.message });
    site.reload();
    say({ ok: true, text: 'Order saved. The live site is updated.' });
  }

  async function patch(key: string, p: Partial<HomeSection>, msg: string) {
    setRows((all) => all.map((r) => (r.key === key ? { ...r, ...p } : r)));
    const { error } = await supabase.from('home_sections').update(p).eq('key', key);
    if (error) {
      say({ ok: false, text: error.message });
      return load();
    }
    site.reload();
    say({ ok: true, text: msg });
  }

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= live.length) return;
    const l = [...live];
    [l[i], l[j]] = [l[j], l[i]];
    persistOrder(l);
  };

  function onDragOver(e: DragEvent, i: number) {
    e.preventDefault();
    if (drag === null || drag === i) return;
    const l = [...live];
    const [m] = l.splice(drag, 1);
    l.splice(i, 0, m);
    setRows((all) => [...l.map((r, k) => ({ ...r, position: k + 1 })), ...all.filter((r) => r.removed_at)]);
    setDrag(i);
  }

  async function remove(r: HomeSection) {
    if (!window.confirm(`Remove “${SECTION_META[r.kind].name}” from the home page? You can bring it back from “Restore removed”.`)) return;
    await patch(r.key, { removed_at: new Date().toISOString(), visible: false }, 'Section removed. Restore it any time.');
    setSel(live.find((x) => x.key !== r.key)?.key ?? null);
  }

  async function restore(r: HomeSection) {
    await patch(r.key, { removed_at: null, visible: true, position: live.length + 1 }, 'Section restored at the end of the page.');
    setSel(r.key);
    setAdding(false);
  }

  async function add(kind: SectionKind) {
    const key = `${kind}-${Date.now().toString(36)}`;
    const row: HomeSection = { key, kind, position: live.length + 1, visible: false, removed_at: null, content: {} };
    const { error } = await supabase.from('home_sections').insert(row);
    if (error) return say({ ok: false, text: error.message });
    setRows((all) => [...all, row]);
    setSel(key);
    setAdding(false);
    say({ ok: true, text: 'Section added at the end. It stays hidden until you switch it on.' });
  }

  async function saveContent() {
    if (!cur || !draft) return;
    setBusy(true);
    // keep only what differs from the defaults, so future default wording still reaches untouched fields
    const d = DEFAULTS[cur.kind] ?? {};
    const content = Object.fromEntries(Object.entries(draft).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(d[k])));
    const { error } = await supabase.from('home_sections').update({ content }).eq('key', cur.key);
    setBusy(false);
    if (error) return say({ ok: false, text: error.message });
    setRows((all) => all.map((r) => (r.key === cur.key ? { ...r, content } : r)));
    site.reload();
    say({ ok: true, text: 'Section saved. The live site is updated.' });
  }

  return (
    <>
      <PageTop crumb="Website › Home" title="Home page sections">
        <a href="/" target="_blank" rel="noopener noreferrer" className={btn.l}>View live site</a>
      </PageTop>
      {toast && (
        <p role="status" className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ${toast.ok ? 'bg-forest text-ivory' : 'bg-[#B3412E] text-white'}`}>
          {toast.text} {!toast.ok && <button className="ml-2 underline" onClick={() => setToast(null)}>Close</button>}
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* section list */}
        <div className={`${card} flex flex-col !p-4 xl:sticky xl:top-6 xl:max-h-[calc(100vh-48px)]`}>
          <div className="flex items-center justify-between"><h2 className="font-display text-[17px] font-semibold">Sections</h2><span className="text-xs text-moss">Drag to reorder</span></div>
          <ol className="mt-2 flex-1 space-y-1.5 overflow-y-auto">
            {live.map((r, i) => {
              const on = r.key === sel;
              const c = withDefaults<any>(r);
              return (
                <li
                  key={r.key}
                  draggable
                  onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; }}
                  onDragOver={(e) => onDragOver(e, i)}
                  onDragEnd={() => { if (drag !== null) persistOrder(live); setDrag(null); }}
                  className={`group grid cursor-grab grid-cols-[16px_24px_1fr_auto] items-center gap-2 rounded-[13px] px-3 py-2 active:cursor-grabbing ${on ? 'bg-forest text-ivory' : 'border border-forest/[.08] bg-[#FBF8F1]'} ${drag === i ? 'opacity-60 ring-2 ring-citrus' : ''}`}
                >
                  <span aria-hidden className={`select-none tracking-[-2px] ${on ? 'text-ivory/50' : 'text-forest/30'}`}>⋮⋮</span>
                  <span className={`font-display text-[11px] font-bold ${on ? 'text-citrus' : 'text-moss'}`}>{String(i + 1).padStart(2, '0')}</span>
                  <button onClick={() => setSel(r.key)} className={`min-w-0 text-left ${r.visible ? '' : 'opacity-60'}`}>
                    <b className="block truncate text-[13.5px]">{SECTION_META[r.kind].name}</b>
                    <span className={`block truncate text-[11.5px] ${on ? 'text-ivory/60' : 'text-moss'}`}>{r.visible ? SECTION_META[r.kind].describe(c) : 'Hidden'}</span>
                  </button>
                  <span className="flex items-center gap-1">
                    <span className="flex flex-col opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                      <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-[10px] leading-none disabled:opacity-20" aria-label={`Move ${SECTION_META[r.kind].name} up`}>▲</button>
                      <button onClick={() => move(i, 1)} disabled={i === live.length - 1} className="px-1 text-[10px] leading-none disabled:opacity-20" aria-label={`Move ${SECTION_META[r.kind].name} down`}>▼</button>
                    </span>
                    <Switch on={r.visible} onChange={(v) => patch(r.key, { visible: v }, v ? 'Section is live.' : 'Section hidden. Its content is kept.')} label={`Show ${SECTION_META[r.kind].name}`} dark={on} />
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex gap-2">
            <button onClick={() => setAdding((a) => !a)} className={`${btn.d} ${btn.sm} flex-1 justify-center`}>+ Add section</button>
            <button onClick={() => setAdding((a) => !a)} disabled={!removed.length} className={`${btn.l} ${btn.sm}`}>Restore removed{removed.length ? ` (${removed.length})` : ''}</button>
          </div>
          {adding && (
            <div className="mt-3 rounded-2xl bg-[#FBF8F1] p-3 text-[13px]">
              {removed.length > 0 && (
                <>
                  <p className="mb-1.5 text-xs font-semibold text-moss">Bring back</p>
                  {removed.map((r) => <button key={r.key} onClick={() => restore(r)} className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-white">↺ {SECTION_META[r.kind].name}</button>)}
                </>
              )}
              <p className="mb-1.5 mt-2 text-xs font-semibold text-moss">Add a new section</p>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_ORDER.map((k) => <button key={k} onClick={() => add(k)} className="rounded-full border border-forest/15 bg-white px-2.5 py-1 text-xs hover:border-forest">{SECTION_META[k].name}</button>)}
              </div>
            </div>
          )}
        </div>

        {/* editor + preview */}
        {cur && draft ? (
          <div className="min-w-0 space-y-4">
            <div className={card}>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-forest px-2.5 py-0.5 font-display text-xs font-bold text-ivory">{String(live.findIndex((r) => r.key === cur.key) + 1).padStart(2, '0')}</span>
                <h2 className="font-display text-xl font-semibold">{SECTION_META[cur.kind].name}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${cur.visible ? 'bg-sage text-[#2E5A3E]' : 'bg-[#EFEDE6] text-moss'}`}>{cur.visible ? '● Live' : '○ Hidden'}</span>
                <span className="flex-1" />
                <button onClick={() => setDraft({ ...DEFAULTS[cur.kind] })} className={`${btn.l} ${btn.sm}`}>Reset to default text</button>
                <button onClick={() => remove(cur)} className={`${btn.l} ${btn.sm} !text-[#B3412E]`}>Remove section</button>
              </div>
              {DATA_LINKS[cur.kind] && (
                <Link to={DATA_LINKS[cur.kind]!.to} className="mt-4 flex items-center justify-between rounded-2xl bg-sage px-4 py-3 text-[13px] font-medium hover:bg-sage-2">{DATA_LINKS[cur.kind]!.label} <span aria-hidden>→</span></Link>
              )}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {FIELDS[cur.kind].map((f) => (
                  <FieldEditor key={f.key} f={f} value={draft[f.key]} onChange={(v) => setDraft({ ...draft, [f.key]: v })} services={site.services} />
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-forest/[.08] pt-4">
                <span className="text-xs text-moss">{dirty ? 'Unsaved changes' : 'All changes saved'}</span>
                <div className="flex gap-2">
                  <button disabled={!dirty} onClick={() => setDraft(withDefaults(cur))} className={btn.l}>Discard</button>
                  <button disabled={!dirty || busy} onClick={saveContent} className={btn.o}>{busy ? 'Saving…' : 'Save section'}</button>
                </div>
              </div>
            </div>
            <div className={card}>
              <div className="flex items-center justify-between"><b className="text-[13px]">Live preview</b><span className="text-xs text-moss">Shows your unsaved changes</span></div>
              <Preview>
                <Section sec={{ ...cur, content: draft, visible: true }} site={site} />
              </Preview>
            </div>
          </div>
        ) : (
          <div className={`${card} text-moss`}>Pick a section to edit it.</div>
        )}
      </div>
    </>
  );
}

/** Renders a section at desktop width, scaled down to fit the card. */
function Preview({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [h, setH] = useState(400);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => {
      if (!box.current || !inner.current) return;
      const s = box.current.clientWidth / 1440;
      setScale(s);
      setH(inner.current.scrollHeight * s);
    });
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="mt-3 overflow-hidden rounded-2xl border border-forest/[.08] bg-ivory" style={{ height: h }}>
      <div ref={inner} className="hp pointer-events-none" style={{ width: 1440, transform: `scale(${scale})`, transformOrigin: 'top left' }} inert>
        <Gradients />
        {children}
      </div>
    </div>
  );
}

function Switch({ on, onChange, label, dark }: { on: boolean; onChange: (v: boolean) => void; label: string; dark?: boolean }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors ${on ? (dark ? 'bg-ivory/25' : 'bg-forest') : 'bg-[#D9D6CC]'}`}>
      <span className={`absolute top-[3px] h-4 w-4 rounded-full shadow transition-all ${on ? 'left-[19px] bg-citrus' : 'left-[3px] bg-white'}`} />
    </button>
  );
}

const inputCls = 'w-full rounded-xl border border-forest/10 bg-[#FBF8F1] px-3 py-2.5 text-[13.5px] outline-none transition focus:border-citrus focus:ring-2 focus:ring-citrus/20';

function FieldEditor({ f, value, onChange, services }: { f: Field; value: any; onChange: (v: any) => void; services: { slug: string; title: string }[] }) {
  const wide = f.type === 'textarea' || f.type === 'list' || f.type === 'services' || f.type === 'image' || f.type === 'toggle';
  const label = <span className="mb-1.5 block text-xs font-semibold">{f.label}</span>;
  const hint = f.hint && <span className="mt-1 block text-[11.5px] text-moss">{f.hint}</span>;
  let body: ReactNode = null;
  if (f.type === 'text' || f.type === 'link') {
    const multi = String(value ?? '').includes('\n') || f.key === 'title';
    body = multi
      ? <textarea className={inputCls} rows={2} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      : <input className={inputCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={f.type === 'link' ? '/contact or https://…' : ''} />;
  } else if (f.type === 'textarea') {
    body = <textarea className={inputCls} rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  } else if (f.type === 'image') {
    body = <ImageField value={value || null} onChange={(v) => onChange(v ?? '')} folder="home" />;
  } else if (f.type === 'toggle') {
    return (
      <label className="flex items-center gap-3 rounded-2xl bg-[#FBF8F1] px-4 py-3 sm:col-span-2">
        <Switch on={!!value} onChange={onChange} label={f.label} />
        <span className="text-[13px]"><b>{f.label}</b>{f.hint && <span className="block text-xs text-moss">{f.hint}</span>}</span>
      </label>
    );
  } else if (f.type === 'services') {
    const v: string[] = value ?? [];
    body = (
      <div className="flex flex-wrap gap-1.5">
        {services.map((s) => {
          const on = v.includes(s.slug);
          return <button type="button" key={s.slug} onClick={() => onChange(on ? v.filter((x) => x !== s.slug) : [...v, s.slug])} className={`rounded-full border px-3 py-1 text-xs ${on ? 'border-forest bg-forest text-ivory' : 'border-forest/15 bg-white'}`}>{s.title}</button>;
        })}
      </div>
    );
  } else if (f.type === 'list') {
    const items: any[] = value ?? [];
    const blank = Object.fromEntries(f.fields.map((x) => [x.key, x.type === 'list' || x.type === 'services' ? [] : '']));
    const set = (i: number, it: any) => onChange(items.map((x, j) => (j === i ? it : x)));
    const mv = (i: number, d: number) => {
      const l = [...items];
      const j = i + d;
      if (j < 0 || j >= l.length) return;
      [l[i], l[j]] = [l[j], l[i]];
      onChange(l);
    };
    body = (
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="rounded-2xl border border-forest/[.08] bg-[#FBF8F1] p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-moss">
              <span className="capitalize">{f.item} {i + 1}</span>
              <span className="flex-1" />
              <button type="button" onClick={() => mv(i, -1)} disabled={i === 0} className="px-1 disabled:opacity-25" aria-label="Move up">▲</button>
              <button type="button" onClick={() => mv(i, 1)} disabled={i === items.length - 1} className="px-1 disabled:opacity-25" aria-label="Move down">▼</button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="px-1 text-[#B3412E]" aria-label={`Remove ${f.item} ${i + 1}`}>✕</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {f.fields.map((sf) => <FieldEditor key={sf.key} f={sf} value={it?.[sf.key]} onChange={(v) => set(i, { ...it, [sf.key]: v })} services={services} />)}
            </div>
          </div>
        ))}
        {(!f.max || items.length < f.max) && <button type="button" onClick={() => onChange([...items, blank])} className={`${btn.l} ${btn.sm}`}>+ Add {f.item}</button>}
      </div>
    );
  }
  const Wrap = f.type === 'list' || f.type === 'services' || f.type === 'image' ? 'div' : 'label';
  return (
    <Wrap className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      {body}
      {hint}
    </Wrap>
  );
}
