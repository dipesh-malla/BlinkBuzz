import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import ImageField from './ImageField';
import { Card, Toggle } from './kit';

type I = { ga_id: string; scheduling_url: string; whatsapp: string; show_timelines: boolean; og_image_url: string | null };

/** Analytics, booking link, chat button, timelines and the default share image. */
export default function IntegrationsCard() {
  const { reload } = useSiteContent();
  const [v, setV] = useState<I | null>(null);
  const [saved, setSaved] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabase.from('site_settings').select('ga_id, scheduling_url, whatsapp, show_timelines, og_image_url').eq('id', 1).single().then(({ data }) => {
      setV(data as I);
      setSaved(JSON.stringify(data));
    });
  }, []);
  if (!v) return null;
  const set = <K extends keyof I>(k: K, x: I[K]) => setV({ ...v, [k]: x });
  const dirty = JSON.stringify(v) !== saved;

  async function save() {
    if (v!.ga_id && !/^G-[A-Z0-9]{4,}$/i.test(v!.ga_id.trim())) return setMsg({ ok: false, text: 'A GA4 Measurement ID looks like G-XXXXXXXXXX.' });
    const patch = { ...v!, ga_id: v!.ga_id.trim().toUpperCase(), scheduling_url: v!.scheduling_url.trim(), whatsapp: v!.whatsapp.replace(/[^\d+]/g, '') };
    const { error } = await supabase.from('site_settings').update(patch).eq('id', 1);
    if (error) return setMsg({ ok: false, text: error.message });
    setV(patch);
    setSaved(JSON.stringify(patch));
    setMsg({ ok: true, text: 'Saved.' });
    reload();
  }

  return (
    <Card
      title="Website integrations"
      action={<button onClick={save} disabled={!dirty} className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-forest disabled:opacity-50">Save</button>}
    >
      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Google Analytics 4 Measurement ID</span>
          <input className="field font-mono" placeholder="G-XXXXXXXXXX" value={v.ga_id} onChange={(e) => set('ga_id', e.target.value)} />
          <span className="mt-1 block text-xs text-moss">From analytics.google.com → Admin → Data streams. Once set, visitors see a cookie banner and analytics loads only if they accept. Tracks page views, form sends, quote requests, service page views and outbound clicks.</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Booking link for intro calls (optional)</span>
          <input className="field" type="url" placeholder="https://calendly.com/blinkbuzz/intro" value={v.scheduling_url} onChange={(e) => set('scheduling_url', e.target.value)} />
          <span className="mt-1 block text-xs text-moss">Shown on Contact and Get a quote. Calendly, Cal.com or Google Calendar booking pages all work.</span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">WhatsApp number for the chat button (optional)</span>
          <input className="field" placeholder="+977 98XXXXXXXX" value={v.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
        </label>
        <div className="rounded-2xl bg-ivory p-4">
          <Toggle on={v.show_timelines} onChange={(x) => set('show_timelines', x)} title="Show typical timelines on service pages" hint="Prices are never shown." />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium">Default share image (1200 × 630)</span>
          <ImageField value={v.og_image_url} onChange={(x) => set('og_image_url', x)} folder="seo" max={1200} />
          <span className="mt-1 block text-xs text-moss">What WhatsApp, Facebook and LinkedIn show when someone shares a page without its own image.</span>
        </div>
        {msg && <p className={`text-sm ${msg.ok ? 'text-forest' : 'text-red-700'}`}>{msg.text}</p>}
      </div>
    </Card>
  );
}
