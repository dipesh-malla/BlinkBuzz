import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import type { Settings } from '../lib/types';
import ImageField from './ImageField';

type F = { key: keyof Settings; label: string; area?: boolean; help?: string };

const groups: { title: string; note?: string; fields: F[] }[] = [
  {
    title: 'Company',
    fields: [
      { key: 'company_name', label: 'Company name', help: 'Used for screen readers and as the sender name in places.' },
      { key: 'legal_name', label: 'Registered name', help: 'Shown in the footer copyright.' },
      { key: 'site_title', label: 'Browser tab title', help: 'Also what Google shows as the page title.' },
      { key: 'footer_tagline', label: 'Footer tagline', area: true },
    ],
  },
  {
    title: 'Hero',
    fields: [
      { key: 'hero_kicker', label: 'Small line above the headline' },
      { key: 'hero_title', label: 'Headline', help: 'Each sentence goes on its own line; the second is shown lighter.' },
      { key: 'hero_subtitle', label: 'Intro', area: true },
    ],
  },
  {
    title: 'Intro and Why BlinkBuzz',
    fields: [
      { key: 'about_title', label: 'Intro statement' },
      { key: 'mission', label: 'Why BlinkBuzz (centre line)', area: true },
    ],
  },
  {
    title: 'Contact details',
    fields: [
      { key: 'email', label: 'Public email' },
      { key: 'phone', label: 'Phone' },
      { key: 'address', label: 'City / address' },
    ],
  },
];

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-forest/5 sm:p-8">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {note && <p className="mt-1 text-sm text-moss">{note}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export default function SettingsEditor() {
  const { reload } = useSiteContent();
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
    setMsg(error ? error.message : 'Saved. The site shows the changes now.');
    if (!error) reload();
  }

  const ink = '#14251D';

  return (
    <div className="max-w-3xl space-y-6 pb-24">
      <h2 className="font-display text-3xl font-bold">Site content</h2>

      <Section title="Brand" note="Logo and wordmark used in the header, footer, admin and browser tab.">
        {/* live preview on both backgrounds */}
        <div className="grid gap-3 sm:grid-cols-2">
          {(['light', 'dark'] as const).map((tone) => {
            const img = tone === 'dark' ? s.logo_dark_url || s.logo_url : s.logo_url;
            const c = tone === 'dark' ? '#F5F3EC' : ink;
            return (
              <div key={tone} className={`flex h-20 items-center gap-2.5 rounded-2xl px-5 ${tone === 'dark' ? 'bg-forest' : 'bg-ivory'}`}>
                {img ? (
                  <img src={img} alt="" className="h-9 w-auto max-w-[160px] object-contain" />
                ) : (
                  <svg viewBox="0 0 24 30" className="h-8 w-auto" fill="none" aria-hidden="true">
                    <rect x="3.6" y="0" width="4.8" height="16" fill={c} />
                    <path d="M6 2.4H11.4C15.3 2.4 17.6 4.8 17.6 7.7C17.6 10.6 15.6 12.8 12.6 12.8" stroke={c} strokeWidth="4.8" />
                    <circle cx="13" cy="19.8" r="7" stroke={c} strokeWidth="4.8" />
                    <circle cx="13" cy="19.8" r="2.2" fill="#F28A3D" />
                  </svg>
                )}
                <span className="font-display text-lg font-bold tracking-[0.14em]">
                  <span className="text-citrus">{s.wordmark_left}</span> <span style={{ color: c }}>{s.wordmark_right}</span>
                </span>
              </div>
            );
          })}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium">Logo image</span>
          <ImageField value={s.logo_url} onChange={(v) => set('logo_url', v)} folder="brand" />
          <span className="mt-1 block text-xs text-moss">PNG or SVG with a transparent background works best. Leave empty to use the built-in “B” mark. Also used as the browser tab icon.</span>
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium">Logo for dark backgrounds (optional)</span>
          <ImageField value={s.logo_dark_url} onChange={(v) => set('logo_dark_url', v)} folder="brand" />
          <span className="mt-1 block text-xs text-moss">A light version for the footer and mobile menu. If empty, the main logo is used.</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Wordmark, orange part</span>
            <input className="field" value={s.wordmark_left} onChange={(e) => set('wordmark_left', e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Wordmark, second part</span>
            <input className="field" value={s.wordmark_right} onChange={(e) => set('wordmark_right', e.target.value)} />
          </label>
        </div>
        <p className="text-xs text-moss">If your logo image already contains the name, clear both wordmark boxes.</p>
      </Section>

      {groups.map((g) => (
        <Section key={g.title} title={g.title}>
          {g.fields.map((f) => (
            <label key={f.key} className="block">
              <span className="mb-1.5 block text-sm font-medium">{f.label}</span>
              {f.area ? (
                <textarea className="field" rows={3} value={String(s[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value as never)} />
              ) : (
                <input className="field" value={String(s[f.key] ?? '')} onChange={(e) => set(f.key, e.target.value as never)} />
              )}
              {f.help && <span className="mt-1 block text-xs text-moss">{f.help}</span>}
            </label>
          ))}
          {g.title === 'Intro and Why BlinkBuzz' && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Intro closing line</span>
              <textarea className="field" rows={3} value={s.about_body} onChange={(e) => set('about_body', e.target.value)} />
            </label>
          )}
        </Section>
      ))}

      <Section title="Social links">
        {['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'].map((k) => (
          <input key={k} className="field" type="url" placeholder={`${k[0].toUpperCase()}${k.slice(1)} URL`} value={s.socials?.[k] ?? ''} onChange={(e) => set('socials', { ...s.socials, [k]: e.target.value })} />
        ))}
      </Section>

      <div className="sticky bottom-4 flex items-center gap-4 rounded-full bg-forest p-2 pl-6 text-ivory shadow-xl">
        <p className="flex-1 text-sm text-ivory/80">{msg || 'Changes go live as soon as you save.'}</p>
        <button onClick={save} disabled={saving} className="rounded-full bg-citrus px-6 py-3 font-semibold text-forest hover:bg-citrus-dark disabled:opacity-60">{saving ? 'Saving…' : 'Save changes'}</button>
      </div>
    </div>
  );
}
