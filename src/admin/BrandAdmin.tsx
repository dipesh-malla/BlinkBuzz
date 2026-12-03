import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import ImageField from './ImageField';
import { Card, Pill, Toggle } from './kit';

type Brand = {
  company_name: string;
  logo_url: string | null;
  logo_dark_url: string | null;
  icon_url: string | null;
  logo_has_name: boolean;
  wordmark_left: string;
  wordmark_right: string;
};
const KEYS: (keyof Brand)[] = ['company_name', 'logo_url', 'logo_dark_url', 'icon_url', 'logo_has_name', 'wordmark_left', 'wordmark_right'];

function Mark({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 30" className="h-8 w-auto" fill="none" aria-hidden="true">
      <rect x="3.6" y="0" width="4.8" height="16" fill={color} />
      <path d="M6 2.4H11.4C15.3 2.4 17.6 4.8 17.6 7.7C17.6 10.6 15.6 12.8 12.6 12.8" stroke={color} strokeWidth="4.8" />
      <circle cx="13" cy="19.8" r="7" stroke={color} strokeWidth="4.8" />
      <circle cx="13" cy="19.8" r="2.2" fill="#F28A3D" />
    </svg>
  );
}

/** Admin → Brand: name, logo, tab icon and wordmark. They show in the menu, footer, admin and browser tab. */
export default function BrandAdmin() {
  const { settings, reload } = useSiteContent();
  const pick = (): Brand => Object.fromEntries(KEYS.map((k) => [k, settings[k]])) as Brand;
  const [b, setB] = useState<Brand>(pick);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => setB(pick()), [settings]); // eslint-disable-line react-hooks/exhaustive-deps

  const saved = pick();
  const dirty = KEYS.some((k) => (b[k] ?? '') !== (saved[k] ?? ''));
  const set = <K extends keyof Brand>(k: K, v: Brand[K]) => setB({ ...b, [k]: v });

  async function save() {
    if (b.company_name.trim().length < 2) return setMsg({ ok: false, text: 'The company name needs at least 2 characters.' });
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.from('site_settings').update({ ...b, company_name: b.company_name.trim(), logo_has_name: b.logo_has_name && !!b.logo_url }).eq('id', 1);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setMsg({ ok: true, text: 'Saved. Live everywhere.' });
    reload();
  }

  const preview = (dark: boolean, label: string) => {
    const img = dark ? b.logo_dark_url || b.logo_url : b.logo_url;
    const ink = dark ? '#F5F3EC' : '#14251D';
    const hide = !!img && b.logo_has_name;
    return (
      <div className="rounded-2xl ring-1 ring-forest/10">
        <div className={`flex h-20 items-center justify-between rounded-t-2xl px-5 ${dark ? 'bg-forest-deep' : 'bg-ivory'}`}>
          <span className="inline-flex items-center gap-2.5">
            {img ? <img src={img} alt="" className={`w-auto object-contain ${hide ? 'h-10 max-w-[200px]' : 'h-9 max-w-[120px]'}`} /> : <Mark color={ink} />}
            {!hide && (
              <span className="font-display text-lg font-bold tracking-[0.14em]">
                <span className="text-citrus">{b.wordmark_left}</span> <span style={{ color: ink }}>{b.wordmark_right}</span>
              </span>
            )}
          </span>
          <span className={`hidden gap-5 text-[13px] sm:flex ${dark ? 'text-ivory/60' : 'text-forest/60'}`}>
            <span>Services</span>
            <span>Work</span>
            <span>About</span>
          </span>
        </div>
        <p className="px-4 py-2 text-xs text-moss">{label}</p>
      </div>
    );
  };

  return (
    <Card
      title="Name & logo"
      pill={dirty ? <Pill tone="warn">Unsaved</Pill> : <Pill tone="on">Live</Pill>}
      action={
        <div className="flex items-center gap-3">
          {msg && <span className={`text-sm ${msg.ok ? 'text-forest' : 'text-red-700'}`}>{msg.ok ? '✓ ' : ''}{msg.text}</span>}
          <button className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-forest hover:bg-citrus-dark disabled:opacity-50" onClick={save} disabled={!dirty || busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="space-y-6">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Company name</span>
            <input className="field" value={b.company_name} maxLength={40} onChange={(e) => set('company_name', e.target.value)} />
            <span className="mt-1 block text-xs text-moss">Used for screen readers, emails and search results.</span>
          </label>

          <div>
            <span className="mb-1.5 block text-sm font-medium">Logo</span>
            <div className="rounded-2xl border border-dashed border-forest/20 p-4">
              <ImageField value={b.logo_url} onChange={(v) => set('logo_url', v)} folder="brand" max={640} />
            </div>
            <span className="mt-1 block text-xs text-moss">PNG or SVG with a transparent background works best. Empty = the built-in “B” mark.</span>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium">Logo for dark backgrounds (optional)</span>
            <div className="rounded-2xl border border-dashed border-forest/20 p-4">
              <ImageField value={b.logo_dark_url} onChange={(v) => set('logo_dark_url', v)} folder="brand" max={640} />
            </div>
            <span className="mt-1 block text-xs text-moss">A light version for the footer and mobile menu. Empty = the main logo.</span>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium">Browser tab icon</span>
            <div className="rounded-2xl border border-dashed border-forest/20 p-4">
              <ImageField value={b.icon_url} onChange={(v) => set('icon_url', v)} folder="brand" max={256} />
            </div>
            <span className="mt-1 block text-xs text-moss">A square symbol without text. Empty = the logo, or the built-in icon.</span>
          </div>

          <div className={`rounded-2xl bg-ivory p-4 ${b.logo_url ? '' : 'opacity-60'}`}>
            <Toggle
              on={b.logo_has_name && !!b.logo_url}
              disabled={!b.logo_url}
              onChange={(v) => set('logo_has_name', v)}
              title="My logo already includes the name"
              hint={b.logo_url ? 'Shows only your logo, without the wordmark next to it.' : 'Upload a logo first.'}
            />
          </div>

          <div className={`grid gap-4 sm:grid-cols-2 ${b.logo_has_name && b.logo_url ? 'opacity-50' : ''}`}>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Wordmark, orange part</span>
              <input className="field" value={b.wordmark_left} maxLength={16} onChange={(e) => set('wordmark_left', e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Wordmark, second part</span>
              <input className="field" value={b.wordmark_right} maxLength={16} onChange={(e) => set('wordmark_right', e.target.value)} />
            </label>
          </div>
        </div>

        <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <p className="text-sm font-medium">Preview</p>
          {preview(false, 'Menu bar')}
          {preview(true, 'Footer and mobile menu')}
          <p className="text-xs text-moss">The tab icon updates as soon as you save; browsers can take a refresh to show it.</p>
        </div>
      </div>
    </Card>
  );
}
