import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Icon, { iconNames } from '../components/Icon';
import ImageField from './ImageField';

type Row = Record<string, unknown> & { id: string; sort_order: number; published: boolean };

export type Field = {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'url' | 'select' | 'checkbox' | 'image' | 'icon' | 'list';
  options?: string[];
  required?: boolean;
};

type Props = {
  table: 'services' | 'projects' | 'team_members';
  title: string;
  hint: string;
  fields: Field[];
  blank: Record<string, unknown>;
};

export default function ListEditor({ table, title, hint, fields, blank }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.from(table).select('*').order('sort_order');
    if (error) setError(error.message);
    setRows((data as Row[]) ?? []);
  }, [table]);

  useEffect(() => {
    load();
  }, [load]);

  async function add() {
    const sort_order = rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0;
    const { data, error } = await supabase.from(table).insert({ ...blank, sort_order }).select().single();
    if (error) return setError(error.message);
    setRows((r) => [...r, data as Row]);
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
  }

  async function togglePublished(r: Row) {
    const { error } = await supabase.from(table).update({ published: !r.published }).eq('id', r.id);
    if (error) return setError(error.message);
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, published: !r.published } : x)));
  }

  async function remove(r: Row) {
    const label = String(r[fields[0].key] ?? 'this item');
    if (!window.confirm(`Delete "${label}"? This can't be undone.`)) return;
    const { error } = await supabase.from(table).delete().eq('id', r.id);
    if (error) return setError(error.message);
    setRows((rs) => rs.filter((x) => x.id !== r.id));
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-moss">{hint}</p>
        </div>
        <button onClick={add} className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-night hover:bg-citrus-dark">+ Add</button>
      </div>
      {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <ul className="mt-8 space-y-3">
        {rows.map((r, i) => (
          <li key={r.id} className="rounded-2xl bg-white shadow-sm ring-1 ring-night/5">
            <div className="flex flex-wrap items-center gap-3 p-4">
              <div className="flex flex-col">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-moss disabled:opacity-25" aria-label="Move up">▲</button>
                <button onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="px-1 text-moss disabled:opacity-25" aria-label="Move down">▼</button>
              </div>
              <button onClick={() => setOpenId(openId === r.id ? null : r.id)} className="flex-1 text-left">
                <span className="font-display font-semibold">{String(r[fields[0].key] ?? '')}</span>
                {r.featured === true && <span className="ml-2 rounded-full bg-citrus/15 px-2 py-0.5 text-xs font-semibold text-citrus-dark">Featured</span>}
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
                folder={table}
                onSaved={(saved) => {
                  setRows((rs) => rs.map((x) => (x.id === saved.id ? saved : x)));
                  setOpenId(null);
                }}
                onDelete={() => remove(r)}
                onError={setError}
                table={table}
              />
            )}
          </li>
        ))}
        {rows.length === 0 && <li className="rounded-2xl border border-dashed border-night/20 p-8 text-center text-moss">Nothing here yet.</li>}
      </ul>
    </div>
  );
}

function RowForm({ row, fields, folder, table, onSaved, onDelete, onError }: {
  row: Row;
  fields: Field[];
  folder: string;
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
      const v = draft[f.key];
      patch[f.key] =
        f.type === 'list' ? ((v as string[] | undefined) ?? []).map((x) => x.trim()).filter(Boolean) : (f.type === 'url' || f.type === 'image') && v === '' ? null : v;
    }
    const { data, error } = await supabase.from(table).update(patch).eq('id', row.id).select().single();
    setSaving(false);
    if (error) return onError(error.message);
    onSaved(data as Row);
  }

  return (
    <div className="space-y-4 border-t border-night/5 p-5">
      {fields.map((f) => (
        <label key={f.key} className="block">
          <span className="mb-1.5 block text-sm font-medium">{f.label}</span>
          {f.type === 'text' && <input className="field" required={f.required} value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)} />}
          {f.type === 'url' && <input className="field" type="url" placeholder="https://" value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)} />}
          {f.type === 'textarea' && <textarea className="field" rows={4} value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)} />}
          {f.type === 'list' && (
            <>
              <textarea className="field" rows={6} value={((draft[f.key] as string[] | undefined) ?? []).join('\n')} onChange={(e) => set(f.key, e.target.value.split('\n'))} />
              <span className="mt-1 block text-xs text-moss">One item per line.</span>
            </>
          )}
          {f.type === 'select' && (
            <select className="field" value={String(draft[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value)}>
              {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          )}
          {f.type === 'checkbox' && (
            <input type="checkbox" className="h-5 w-5 accent-[#FF851B]" checked={Boolean(draft[f.key])} onChange={(e) => set(f.key, e.target.checked)} />
          )}
          {f.type === 'image' && <ImageField value={(draft[f.key] as string | null) ?? null} onChange={(v) => set(f.key, v)} folder={folder} />}
          {f.type === 'icon' && (
            <span className="flex flex-wrap gap-2">
              {iconNames.map((n) => (
                <button type="button" key={n} title={n} onClick={() => set(f.key, n)} className={`rounded-xl p-2.5 ${draft[f.key] === n ? 'bg-citrus text-night' : 'bg-sage text-forest'}`}>
                  <Icon name={n} className="h-5 w-5" />
                </button>
              ))}
            </span>
          )}
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button onClick={save} disabled={saving} className="rounded-full bg-night px-6 py-2.5 text-sm font-semibold text-ivory disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
        <button onClick={onDelete} className="ml-auto text-sm font-semibold text-red-700">Delete</button>
      </div>
    </div>
  );
}
