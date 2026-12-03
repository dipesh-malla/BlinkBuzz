import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import ImageField from './ImageField';
import { Card } from './kit';
import type { PageSeo } from '../lib/types';

const PAGES = [
  { path: '/', name: 'Home' },
  { path: '/about', name: 'About' },
  { path: '/services', name: 'Services overview' },
  { path: '/portfolio', name: 'Work' },
  { path: '/insights', name: 'Insights' },
  { path: '/contact', name: 'Contact' },
  { path: '/quote', name: 'Get a quote' },
  { path: '/careers', name: 'Careers' },
];

/** Per-page search title, description and share image (FR-17). Service pages, case studies and articles have their own fields. */
export default function SeoAdmin() {
  const { reload } = useSiteContent();
  const [rows, setRows] = useState<Record<string, PageSeo>>({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    supabase.from('page_seo').select('*').then(({ data }) => setRows(Object.fromEntries(((data as PageSeo[]) ?? []).map((r) => [r.path, r]))));
  }, []);

  const get = (p: string): PageSeo => rows[p] ?? { path: p, title: '', description: '', image_url: null };
  const set = (p: string, k: keyof PageSeo, v: string | null) => setRows((r) => ({ ...r, [p]: { ...get(p), [k]: v } }));

  async function save() {
    const list = PAGES.map((p) => get(p.path));
    const { error } = await supabase.from('page_seo').upsert(list.map((r) => ({ ...r, updated_at: new Date().toISOString() })));
    setMsg(error ? error.message : 'Saved. Search engines pick up changes on their next visit.');
    if (!error) reload();
  }

  return (
    <div className="max-w-4xl space-y-6 pb-24">
      <div>
        <h2 className="font-display text-3xl font-bold">Search and sharing</h2>
        <p className="mt-1 text-sm text-moss">Leave a box empty to use the page's built-in text. Titles work best under 60 characters, descriptions under 155. Service pages, case studies and articles are edited in their own tabs.</p>
      </div>
      {PAGES.map((p) => {
        const r = get(p.path);
        return (
          <Card key={p.path} title={p.name} pill={<span className="text-xs text-moss">{p.path}</span>}>
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 flex justify-between text-sm font-medium">Title <span className={`font-normal ${r.title.length > 60 ? 'text-citrus-dark' : 'text-moss'}`}>{r.title.length}/60</span></span>
                <input className="field" value={r.title} onChange={(e) => set(p.path, 'title', e.target.value)} />
              </label>
              <label className="block">
                <span className="mb-1.5 flex justify-between text-sm font-medium">Description <span className={`font-normal ${r.description.length > 155 ? 'text-citrus-dark' : 'text-moss'}`}>{r.description.length}/155</span></span>
                <textarea className="field" rows={2} value={r.description} onChange={(e) => set(p.path, 'description', e.target.value)} />
              </label>
              <div>
                <span className="mb-1.5 block text-sm font-medium">Share image (1200 × 630)</span>
                <ImageField value={r.image_url} onChange={(v) => set(p.path, 'image_url', v)} folder="seo" max={1200} />
              </div>
            </div>
          </Card>
        );
      })}
      <div className="sticky bottom-4 flex items-center gap-4 rounded-full bg-forest p-2 pl-6 text-ivory shadow-xl">
        <p className="flex-1 text-sm text-ivory/80">{msg || 'Changes go live when you save.'}</p>
        <button onClick={save} className="rounded-full bg-citrus px-6 py-3 font-semibold text-forest hover:bg-citrus-dark">Save</button>
      </div>
    </div>
  );
}
