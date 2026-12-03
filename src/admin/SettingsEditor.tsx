import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import type { NamedText, Settings } from '../lib/types';
import { Card, Toggle } from './kit';

type K = keyof Settings;

/** Admin → Content: everything on the pages that isn't a list (home text, story, careers, legal, contact). */
export default function SettingsEditor() {
  const { reload } = useSiteContent();
  const [s, setS] = useState<Settings | null>(null);
  const [saved, setSaved] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from('site_settings').select('*').eq('id', 1).single().then(({ data }) => {
      setS(data as Settings);
      setSaved(JSON.stringify(data));
    });
  }, []);

  if (!s) return <p className="text-moss">Loading…</p>;
  const set = <T extends K>(k: T, v: Settings[T]) => setS({ ...s, [k]: v });
  const dirty = JSON.stringify(s) !== saved;

  async function save() {
    setBusy(true);
    const { id: _id, ...patch } = s!;
    void _id;
    const { error } = await supabase.from('site_settings').update(patch).eq('id', 1);
    setBusy(false);
    if (error) return setMsg(error.message);
    setSaved(JSON.stringify(s));
    setMsg('Saved. Live for every visitor.');
    reload();
  }

  const input = (k: K, label: string, help?: string) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input className="field" value={String(s[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} />
      {help && <span className="mt-1 block text-xs text-moss">{help}</span>}
    </label>
  );
  const area = (k: K, label: string, rows = 3, help?: ReactNode, mono = false) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <textarea className={`field ${mono ? 'font-mono text-sm' : ''}`} rows={rows} value={String(s[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} />
      {help && <span className="mt-1 block text-xs text-moss">{help}</span>}
    </label>
  );
  const md = <>Markdown: ## heading, **bold**, - list, [text](https://link).</>;
  const values = s.values_list ?? [];
  const setValue = (i: number, k: keyof NamedText, v: string) => set('values_list', values.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  return (
    <div className="max-w-4xl space-y-6 pb-24">
      <div>
        <h2 className="font-display text-3xl font-bold">Content</h2>
        <p className="mt-1 text-sm text-moss">Page text. Services, work, articles and team have their own tabs; logo and name are under Brand.</p>
      </div>

      <Card title="Home page">
        <div className="space-y-5">
          {input('hero_kicker', 'Small line above the headline')}
          {input('hero_title', 'Headline', 'Each sentence goes on its own line; the second is shown lighter.')}
          {area('hero_subtitle', 'Value proposition (one or two sentences)', 2)}
          {input('about_title', 'Intro statement')}
          {area('mission', 'Why BlinkBuzz line', 2)}
        </div>
      </Card>

      <Card title="About: our story" note="The founding story, from the classroom to the business room. Founders and team are edited in the Team tab.">
        <div className="space-y-5">
          {input('story_title', 'Story headline')}
          {area('story_body', 'The story', 12, md, true)}
          <div>
            <span className="mb-2 block text-sm font-medium">Values</span>
            <div className="space-y-2">
              {values.map((v, i) => (
                <div key={i} className="flex flex-col gap-2 rounded-xl bg-ivory p-2 sm:flex-row">
                  <input className="field flex-1 py-2 text-sm" placeholder="Value" value={v.name} onChange={(e) => setValue(i, 'name', e.target.value)} />
                  <input className="field flex-[2] py-2 text-sm" placeholder="What it means in practice" value={v.text} onChange={(e) => setValue(i, 'text', e.target.value)} />
                  <button type="button" onClick={() => set('values_list', values.filter((_, j) => j !== i))} className="px-2 text-red-700" aria-label="Remove value">✕</button>
                </div>
              ))}
              <button type="button" className="text-sm font-semibold text-citrus-dark" onClick={() => set('values_list', [...values, { name: '', text: '' }])}>+ Add value</button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Careers and collaboration">
        <div className="space-y-5">
          <div className="rounded-2xl bg-ivory p-4"><Toggle on={s.careers_open} onChange={(v) => set('careers_open', v)} title="We have open roles" hint="Changes the intro on the Careers page. List the roles in the text below." /></div>
          {area('careers_body', 'Careers page text', 8, md, true)}
        </div>
      </Card>

      <Card title="Legal pages" note="Linked from the footer and every form. Have them checked before launch; the drafts are a starting point, not legal advice.">
        <div className="space-y-5">
          {area('privacy_body', 'Privacy policy', 14, md, true)}
          {area('terms_body', 'Terms of use', 10, md, true)}
        </div>
      </Card>

      <Card title="Contact details">
        <div className="grid gap-5 sm:grid-cols-2">
          {input('email', 'Public email')}
          {input('phone', 'Phone')}
          {input('address', 'Address')}
          {input('legal_name', 'Registered company name')}
        </div>
        <div className="mt-5 space-y-3">
          <span className="block text-sm font-medium">Social links</span>
          {['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'].map((k) => (
            <input key={k} className="field" type="url" placeholder={`${k[0].toUpperCase()}${k.slice(1)} URL`} value={s.socials?.[k] ?? ''} onChange={(e) => set('socials', { ...s.socials, [k]: e.target.value })} />
          ))}
        </div>
      </Card>

      <div className="sticky bottom-4 flex items-center gap-4 rounded-full bg-forest p-2 pl-6 text-ivory shadow-xl">
        <p className="flex-1 text-sm text-ivory/80">{dirty ? 'You have unsaved changes.' : msg || 'Changes go live when you save.'}</p>
        <button onClick={save} disabled={!dirty || busy} className="rounded-full bg-citrus px-6 py-3 font-semibold text-forest hover:bg-citrus-dark disabled:opacity-50">{busy ? 'Saving…' : 'Save changes'}</button>
      </div>
    </div>
  );
}
