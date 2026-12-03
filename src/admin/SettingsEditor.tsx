import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Settings, Stat } from '../lib/types';
import ImageField from './ImageField';

const text: { key: keyof Settings; label: string; area?: boolean; help?: string }[] = [
  { key: 'hero_kicker', label: 'Hero label' },
  { key: 'hero_title', label: 'Hero headline' },
  { key: 'hero_highlight', label: 'Underlined word(s) in headline', help: 'Must appear exactly in the headline.' },
  { key: 'hero_subtitle', label: 'Hero intro', area: true },
  { key: 'about_title', label: 'About heading' },
  { key: 'about_body', label: 'About text', area: true },
  { key: 'mission', label: 'Mission statement', area: true },
  { key: 'email', label: 'Contact email' },
  { key: 'phone', label: 'Phone' },
  { key: 'address', label: 'Address' },
  { key: 'legal_name', label: 'Registered name' },
];

export default function SettingsEditor() {
  const [s, setS] = useState<Settings | null>(null);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('site_settings').select('*').eq('id', 1).single().then(({ data }) => setS(data as Settings));
  }, []);

  if (!s) return <p className="text-moss">Loading…</p>;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS({ ...s, [k]: v });

  async function save() {
    if (!s) return;
    setSaving(true);
    const { id: _id, ...patch } = s;
    void _id;
    const { error } = await supabase.from('site_settings').update(patch).eq('id', 1);
    setSaving(false);
    setMsg(error ? error.message : 'Saved. Refresh the public site to see changes.');
  }

  const stats = s.stats ?? [];
  const setStat = (i: number, k: keyof Stat, v: string) => set('stats', stats.map((st, j) => (j === i ? { ...st, [k]: v } : st)));

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="font-display text-3xl font-bold">Site content</h2>
      {text.map((f) => (
        <label key={f.key} className="block">
          <span className="mb-1.5 block text-sm font-medium">{f.label}</span>
          {f.area ? (
            <textarea className="field" rows={4} value={String(s[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value as never)} />
          ) : (
            <input className="field" value={String(s[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value as never)} />
          )}
          {f.help && <span className="mt-1 block text-xs text-moss">{f.help}</span>}
        </label>
      ))}

      <div>
        <span className="mb-1.5 block text-sm font-medium">Hero background photo (optional, real photos only)</span>
        <ImageField value={s.hero_image_url} onChange={(v) => set('hero_image_url', v)} folder="site" />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Hero numbers (up to 3)</legend>
        <div className="space-y-2">
          {stats.map((st, i) => (
            <div key={i} className="flex gap-2">
              <input className="field w-32" placeholder="Value" value={st.value} onChange={(e) => setStat(i, 'value', e.target.value)} />
              <input className="field" placeholder="Label" value={st.label} onChange={(e) => setStat(i, 'label', e.target.value)} />
              <button type="button" onClick={() => set('stats', stats.filter((_, j) => j !== i))} className="px-2 text-moss" aria-label="Remove">✕</button>
            </div>
          ))}
        </div>
        {stats.length < 3 && (
          <button type="button" onClick={() => set('stats', [...stats, { value: '', label: '' }])} className="mt-2 text-sm font-semibold text-citrus-dark">+ Add number</button>
        )}
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Social links</legend>
        {['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'].map((k) => (
          <input key={k} className="field" type="url" placeholder={`${k} URL`} value={s.socials?.[k] ?? ''} onChange={(e) => set('socials', { ...s.socials, [k]: e.target.value })} />
        ))}
      </fieldset>

      <div className="flex items-center gap-4">
        <button onClick={save} disabled={saving} className="rounded-full bg-citrus px-6 py-3 font-semibold text-night hover:bg-citrus-dark disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button>
        {msg && <p className="text-sm text-moss">{msg}</p>}
      </div>
    </div>
  );
}
