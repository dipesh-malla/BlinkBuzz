import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import Icon, { iconNames } from '../components/Icon';
import ImageField from './ImageField';
import { uploadImage } from './upload';
import { shrinkImage } from './kit';

type Row = Record<string, unknown> & { id: string; sort_order?: number; published: boolean };

export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'url' | 'email' | 'date' | 'markdown'; required?: boolean; help?: string; rows?: number }
  | { key: string; label: string; type: 'select'; options: string[]; help?: string }
  | { key: string; label: string; type: 'checkbox' | 'image' | 'icon' | 'list' | 'gallery'; help?: string }
  | { key: string; label: string; type: 'multi'; options: { value: string; label: string }[]; help?: string }
  | { key: string; label: string; type: 'rows'; cols: { key: string; label: string; wide?: boolean }[]; help?: string }
  | { key: string; label: string; type: 'heading' };

type Props = {
  table: 'services' | 'projects' | 'team_members' | 'posts' | 'testimonials' | 'faqs' | 'events';
  title: string;
  hint: string;
  fields: Field[];
  blank: Record<string, unknown>;
  order?: string;
  titleKey?: string;
  badge?: (r: Row) => string | null;
};

const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80);

export default function ListEditor({ table, title, hint, fields, blank, order = 'sort_order', titleKey, badge }: Props) {
  const { reload } = useSiteContent();
  const [rows, setRows] = useState<Row[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const tk = titleKey ?? (fields.find((f) => f.type !== 'heading') as { key: string }).key;
  const sortable = order === 'sort_order';

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').order(order, { ascending: order === 'sort_order', nullsFirst: true });
    if (error) setError(error.message);
    setRows((data as Row[]) ?? []);
  }, [table, order]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    setError('');
    const extra: Record<string, unknown> = {};
    if (sortable) extra.sort_order = rows.length ? Math.max(...rows.map((r) => r.sort_order ?? 0)) + 1 : 0;
    if ('slug' in blank) extra.slug = `${slugify(String(blank[tk] ?? 'new'))}-${Date.now().toString(36)}`;
    const { data, error } = await supabase.from(table).insert({ ...blank, ...extra }).select().single();
    if (error) return setError(error.message);
    setRows((r) => (sortable ? [...r, data as Row] : [data as Row, ...r]));
    setOpenId((data as Row).id);
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i], b = rows[j];
    const next = [...rows];
    next[i] = { ...b, sort_order: a.sort_order };
    next[j] = { ...a, sort_order: b.sort_order };
    setRows(next);
    await Promise.all([
      supabase.from(table).update({ sort_order: b.sort_order }).eq('id', a.id),
      supabase.from(table).update({ sort_order: a.sort_order }).eq('id', b.id),
    ]);
    reload();
  }

  async function togglePublished(r: Row) {
    const patch: Record<string, unknown> = { published: !r.published };
    if (table === 'posts' && !r.published && !r.published_at) patch.published_at = new Date().toISOString();
    const { data, error } = await supabase.from(table).update(patch).eq('id', r.id).select().single();
    if (error) return setError(error.message);
    setRows((rs) => rs.map((x) => (x.id === r.id ? (data as Row) : x)));
    reload();
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete "${String(r[tk] ?? 'this item')}"? This can't be undone.`)) return;
    const { error } = await supabase.from(table).delete().eq('id', r.id);
    if (error) return setError(error.message);
    setRows((rs) => rs.filter((x) => x.id !== r.id));
    reload();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-moss">{hint}</p>
        </div>
        <button onClick={add} className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-forest hover:bg-citrus-dark">+ Add</button>
      </div>
      {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <ul className="mt-8 space-y-3">
        {rows.map((r, i) => (
          <li key={r.id} className="rounded-2xl bg-white shadow-sm ring-1 ring-forest/5">
            <div className="flex flex-wrap items-center gap-3 p-4">
              {sortable && (
                <div className="flex flex-col">
                  <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-moss disabled:opacity-25" aria-label="Move up">▲</button>
                  <button onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="px-1 text-moss disabled:opacity-25" aria-label="Move down">▼</button>
                </div>
              )}
              <button onClick={() => setOpenId(openId === r.id ? null : r.id)} className="min-w-0 flex-1 text-left">
                <span className="font-display font-semibold">{String(r[tk] ?? '') || 'Untitled'}</span>
                {badge?.(r) && <span className="ml-2 rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-forest/80">{badge(r)}</span>}
                {r.featured === true && <span className="ml-2 rounded-full bg-citrus/15 px-2 py-0.5 text-xs font-semibold text-citrus-dark">Featured</span>}
                {r.is_sample === true && <span className="ml-2 rounded-full bg-sage px-2 py-0.5 text-xs font-semibold">Sample</span>}
              </button>
              <button onClick={() => togglePublished(r)} className={`rounded-full px-3 py-1 text-xs font-semibold ${r.published ? 'bg-forest text-ivory' : 'bg-sage text-moss'}`}>
                {r.published ? 'Published' : 'Draft'}
              </button>
              <button onClick={() => setOpenId(openId === r.id ? null : r.id)} className="text-sm font-semibold text-citrus-dark">{openId === r.id ? 'Close' : 'Edit'}</button>
            </div>
            {openId === r.id && (
              <RowForm
                row={r}
                fields={fields}
                table={table}
                onSaved={(saved) => {
                  setRows((rs) => rs.map((x) => (x.id === saved.id ? saved : x)));
                  setOpenId(null);
                  reload();
                }}
                onDelete={() => remove(r)}
                onError={setError}
              />
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="rounded-2xl border border-dashed border-forest/20 p-8 text-center text-moss">Nothing here yet. Press + Add.</li>}
      </ul>
    </div>
  );
}

function GalleryField({ value, onChange, folder }: { value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((u, i) => (
          <div key={u} className="relative">
            <img src={u} alt="" className="h-24 w-36 rounded-xl object-cover" />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-forest/80 px-2 text-xs text-ivory" aria-label="Remove image">✕</button>
          </div>
        ))}
        <label className="flex h-24 w-36 cursor-pointer items-center justify-center rounded-xl border border-dashed border-forest/30 text-sm font-semibold hover:border-forest">
          {busy ? 'Uploading…' : '+ Add images'}
          <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif" className="hidden" disabled={busy} onChange={async (e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = '';
            if (!files.length) return;
            setBusy(true);
            const urls: string[] = [];
            for (const f of files) {
              try { urls.push(await uploadImage(await shrinkImage(f, 1800), folder)); } catch { /* skip */ }
            }
            onChange([...value, ...urls]);
            setBusy(false);
          }} />
        </label>
      </div>
    </div>
  );
}

function RowsField({ value, onChange, cols }: { value: Record<string, string>[]; onChange: (v: Record<string, string>[]) => void; cols: { key: string; label: string; wide?: boolean }[] }) {
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-xl bg-ivory p-2 sm:flex-row">
          {cols.map((c) => (
            c.wide ? (
              <textarea key={c.key} rows={2} className="field flex-[2] py-2 text-sm" placeholder={c.label} aria-label={c.label} value={row[c.key] ?? ''} onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, [c.key]: e.target.value } : r)))} />
            ) : (
              <input key={c.key} className="field flex-1 py-2 text-sm" placeholder={c.label} aria-label={c.label} value={row[c.key] ?? ''} onChange={(e) => onChange(value.map((r, j) => (j === i ? { ...r, [c.key]: e.target.value } : r)))} />
            )
          ))}
          <div className="flex shrink-0 gap-1 sm:flex-col">
            <button type="button" disabled={i === 0} onClick={() => { const n = [...value]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); }} className="rounded-lg px-2 text-moss disabled:opacity-25" aria-label="Move up">▲</button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded-lg px-2 text-red-700" aria-label="Remove row">✕</button>
          </div>
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-citrus-dark" onClick={() => onChange([...value, Object.fromEntries(cols.map((c) => [c.key, '']))])}>+ Add row</button>
    </div>
  );
}

function RowForm({ row, fields, table, onSaved, onDelete, onError }: {
  row: Row;
  fields: Field[];
  table: Props['table'];
  onSaved: (r: Row) => void;
  onDelete: () => void;
  onError: (m: string) => void;
}) {
  const [draft, setDraft] = useState<Row>(row);
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: unknown) => setDraft((d) => ({ ...d, [k]: v }));

  async function save() {
    setSaving(true);
    const patch: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === 'heading') continue;
      let v = draft[f.key];
      if (f.type === 'list') v = ((v as string[] | undefined) ?? []).map((x) => x.trim()).filter(Boolean);
      if (f.type === 'rows') v = ((v as Record<string, string>[] | undefined) ?? []).filter((r) => Object.values(r).some((x) => String(x).trim()));
      if ((f.type === 'url' || f.type === 'image' || f.type === 'date') && v === '') v = null;
      if (f.key === 'slug') v = slugify(String(v ?? ''));
      if (f.key === 'parent' && v === '') v = null;
      patch[f.key] = v;
    }
    if (table === 'services' && 'parent' in patch) patch.grp = patch.parent ? 'sub' : 'pillar';
    const { data, error } = await supabase.from(table).update(patch).eq('id', row.id).select().single();
    setSaving(false);
    if (error) return onError(error.code === '23505' ? 'That web address (slug) is already used by another item.' : error.message);
    onSaved(data as Row);
  }

  return (
    <div className="space-y-5 border-t border-forest/5 p-5">
      {fields.map((f) =>
        f.type === 'heading' ? (
          <p key={f.label} className="border-b border-forest/10 pb-2 pt-4 font-display text-lg font-semibold">{f.label}</p>
        ) : (
          <div key={f.key} className="block">
            <label className="mb-1.5 block text-sm font-medium" htmlFor={`f-${row.id}-${f.key}`}>{f.label}</label>
            {(f.type === 'text' || f.type === 'url' || f.type === 'email') && (
              <input id={`f-${row.id}-${f.key}`} className="field" type={f.type === 'text' ? 'text' : f.type} required={'required' in f && f.required} value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)} />
            )}
            {f.type === 'date' && (
              <input id={`f-${row.id}-${f.key}`} className="field" type="date" value={draft[f.key] ? String(draft[f.key]).slice(0, 10) : ''} onChange={(e) => set(f.key, e.target.value ? new Date(e.target.value).toISOString() : '')} />
            )}
            {(f.type === 'textarea' || f.type === 'markdown') && (
              <textarea id={`f-${row.id}-${f.key}`} className={`field ${f.type === 'markdown' ? 'font-mono text-sm' : ''}`} rows={('rows' in f && f.rows) || (f.type === 'markdown' ? 16 : 4)} value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)} />
            )}
            {f.type === 'list' && (
              <textarea id={`f-${row.id}-${f.key}`} className="field" rows={5} value={((draft[f.key] as string[] | undefined) ?? []).join('\n')} onChange={(e) => set(f.key, e.target.value.split('\n'))} />
            )}
            {f.type === 'select' && (
              <select id={`f-${row.id}-${f.key}`} className="field" value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)}>
                {f.options.map((o) => <option key={o} value={o}>{o || 'None'}</option>)}
              </select>
            )}
            {f.type === 'checkbox' && (
              <input id={`f-${row.id}-${f.key}`} type="checkbox" className="h-5 w-5 accent-[#F28A3D]" checked={Boolean(draft[f.key])} onChange={(e) => set(f.key, e.target.checked)} />
            )}
            {f.type === 'multi' && (
              <div className="flex flex-wrap gap-2">
                {f.options.map((o) => {
                  const cur = (draft[f.key] as string[] | undefined) ?? [];
                  const on = cur.includes(o.value);
                  return (
                    <button type="button" key={o.value} aria-pressed={on} onClick={() => set(f.key, on ? cur.filter((x) => x !== o.value) : [...cur, o.value])} className={`rounded-full px-3.5 py-1.5 text-sm ${on ? 'bg-forest text-ivory' : 'bg-sage text-forest/80'}`}>
                      {o.label}
                    </button>
                  );
                })}
              </div>
            )}
            {f.type === 'image' && <ImageField value={(draft[f.key] as string | null) ?? null} onChange={(v) => set(f.key, v)} folder={table} />}
            {f.type === 'gallery' && <GalleryField value={(draft[f.key] as string[] | undefined) ?? []} onChange={(v) => set(f.key, v)} folder={table} />}
            {f.type === 'rows' && <RowsField value={(draft[f.key] as Record<string, string>[] | undefined) ?? []} onChange={(v) => set(f.key, v)} cols={f.cols} />}
            {f.type === 'icon' && (
              <span className="flex flex-wrap gap-2">
                {iconNames.map((n) => (
                  <button type="button" key={n} title={n} onClick={() => set(f.key, n)} className={`rounded-xl p-2.5 ${draft[f.key] === n ? 'bg-citrus text-forest' : 'bg-sage text-forest'}`}>
                    <Icon name={n} className="h-5 w-5" />
                  </button>
                ))}
              </span>
            )}
            {'help' in f && f.help && <span className="mt-1 block text-xs text-moss">{f.help}</span>}
            {f.type === 'list' && !('help' in f && f.help) && <span className="mt-1 block text-xs text-moss">One per line.</span>}
          </div>
        ),
      )}
      <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-full bg-white/90 py-2 backdrop-blur">
        <button onClick={save} disabled={saving} className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-ivory disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
        <button onClick={onDelete} className="ml-auto text-sm font-semibold text-red-700">Delete</button>
      </div>
    </div>
  );
}
