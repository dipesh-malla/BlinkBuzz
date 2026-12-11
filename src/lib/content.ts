import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, supabaseReady } from './supabase';
import type { Faq, PageSeo, Post, Project, Service, Settings, SiteEvent, TeamMember, Testimonial } from './types';
import { fallbackSections, type HomeSection } from './home';
import { buildTree } from './services';

/** Used until Supabase answers, or if it can't be reached, so pages are never blank. */
export const fallbackSettings: Settings = {
  id: 1,
  company_name: 'BlinkBuzz',
  legal_name: 'Blink Buzz Creation',
  hero_kicker: 'Research, development and design, from Kathmandu to anywhere',
  hero_title: 'Think digital. Build beyond.',
  hero_highlight: '',
  hero_subtitle: 'We research what to build, build it, and design how people use it: one team from first question to finished product.',
  about_title: 'Good ideas need more than good technology.',
  about_body: 'Research, development and design sit in one team at BlinkBuzz, not three handovers.',
  mission: 'Creative thinking, purposeful development and work that holds up after launch.',
  email: 'info@blinkbuzz.com.np',
  phone: '',
  address: 'Kathmandu, Nepal',
  socials: {},
  stats: [],
  hero_image_url: null,
  logo_url: null,
  logo_dark_url: null,
  icon_url: null,
  logo_has_name: false,
  wordmark_left: 'BLINK',
  wordmark_right: 'BUZZ',
  site_title: 'Blink Buzz Creation | Software, Web & App Development Company in Nepal',
  footer_tagline: 'A software and digital product company in Kathmandu, Nepal: websites, apps, brands and UI/UX, with research and development built in.',
  story_title: 'From the classroom to the business room.',
  story_body: '',
  values_list: [],
  privacy_body: '',
  terms_body: '',
  careers_body: '',
  careers_open: false,
  ga_id: '',
  scheduling_url: '',
  whatsapp: '',
  show_timelines: true,
  og_image_url: null,
};

const S = (parent: string, slug: string, title: string, summary: string, icon: string, image: string, i: number): Service => ({
  id: `fallback-${slug}`, slug, grp: 'sub', parent, gallery: [], image_url: image, title, summary, headline: summary, icon, items: [], for_whom: [], offerings: [], process: [], process_loop: false,
  timeline: '', deliverables: [], engagement: [], technology: [], trust: [], faqs: [], related: '', related_slugs: [], seo_title: '', seo_description: '', sort_order: i, published: true,
});

const PSD = 'product-and-software-development';
/** Mirrors the services table, used only until Supabase answers or if it can't be reached. */
export const fallbackServices: Service[] = buildTree([
  S(PSD, 'website-development', 'Website Development', 'Modern, fast and scalable web solutions.', 'code', '/img/svc-web-v2.webp', 1),
  S(PSD, 'software-development', 'Software and Web App Development', 'Custom apps for real-world impact.', 'code', '/img/svc-app-v2.webp', 2),
  S(PSD, 'mobile-app-development', 'Mobile App Development', 'Custom apps for real-world impact.', 'phone', '/img/svc-app-v2.webp', 3),
  S(PSD, 'software-testing-qa', 'Software Testing and QA', 'Deliver reliable and bug-free products.', 'shield', '/img/svc-qa-v2.webp', 4),
  S(PSD, 'seo-website-optimization', 'SEO and Website Optimization', 'Get found. Grow faster.', 'chart', '/img/svc-seo-v2.webp', 5),
  S(PSD, 'maintenance-support', 'Maintenance and Technical Support', 'Keep your digital presence at its best.', 'gear', '/img/svc-maint-v2.webp', 6),
  S('product-design', 'ui-ux-design', 'UI/UX Design', 'Design experiences people love.', 'pen', '/img/svc-uiux-v2.webp', 8),
  S('product-design', 'graphic-design', 'Graphic Design and Brand Identity', 'Build a strong brand presence.', 'spark', '/img/svc-brand-v2.webp', 9),
]);

export type SiteContent = {
  settings: Settings;
  services: Service[];
  projects: Project[];
  team: TeamMember[];
  posts: Post[];
  seo: Record<string, PageSeo>;
  sections: HomeSection[];
  testimonials: Testimonial[];
  faqs: Faq[];
  events: SiteEvent[];
  loading: boolean;
  reload: () => void;
};

const initial: SiteContent = {
  settings: fallbackSettings,
  services: fallbackServices,
  projects: [],
  team: [],
  posts: [],
  seo: {},
  sections: fallbackSections,
  testimonials: [],
  faqs: [],
  events: [],
  loading: supabaseReady,
  reload: () => {},
};

const Ctx = createContext<SiteContent>(initial);

const fixService = (x: Service): Service => ({
  ...x,
  items: x.items ?? [], for_whom: x.for_whom ?? [], offerings: x.offerings ?? [], process: x.process ?? [], deliverables: x.deliverables ?? [],
  engagement: x.engagement ?? [], technology: x.technology ?? [], trust: x.trust ?? [], faqs: x.faqs ?? [], related_slugs: x.related_slugs ?? [],
  parent: x.parent ?? null, gallery: x.gallery ?? [],
});

const fixProject = (x: Project): Project => ({
  ...x, service_slugs: x.service_slugs ?? [], metrics: x.metrics ?? [], gallery: x.gallery ?? [], tools: x.tools ?? [], steps: x.steps ?? [],
  industry: x.industry ?? '', team: x.team ?? '', duration: x.duration ?? '', quote: x.quote ?? '', quote_by: x.quote_by ?? '',
});

/** Loads all public content once and shares it with every page. Data is small, so one fetch keeps navigation instant. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<SiteContent, 'reload'>>(initial);

  const load = useCallback(async () => {
    if (!supabaseReady) return;
    const [s, sv, p, t, po, seo, hs, tm, fq, ev] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('services').select('*').eq('published', true).not('slug', 'is', null).order('sort_order'),
      supabase.from('projects').select('*').eq('published', true).not('slug', 'is', null).order('sort_order'),
      supabase.from('team_members').select('*').eq('published', true).order('sort_order'),
      supabase.from('posts').select('id, slug, title, excerpt, cover_url, category, author, published, published_at, seo_description').eq('published', true).order('published_at', { ascending: false }).limit(60),
      supabase.from('page_seo').select('*'),
      supabase.from('home_sections').select('key, kind, position, visible, removed_at, content').is('removed_at', null).order('position'),
      supabase.from('testimonials').select('*').eq('published', true).order('featured', { ascending: false }).order('sort_order'),
      supabase.from('faqs').select('*').eq('published', true).order('sort_order'),
      supabase.from('events').select('*').eq('published', true).order('starts_on', { ascending: true }),
    ]);
    setState({
      settings: s.data ? { ...fallbackSettings, ...(s.data as Settings) } : fallbackSettings,
      services: sv.data?.length ? buildTree((sv.data as Service[]).map(fixService)) : fallbackServices,
      projects: ((p.data as Project[] | null) ?? []).map(fixProject),
      team: (t.data as TeamMember[] | null) ?? [],
      posts: ((po.data as Post[] | null) ?? []).map((x) => ({ ...x, body: '' })),
      seo: Object.fromEntries(((seo.data as PageSeo[] | null) ?? []).map((r) => [r.path, r])),
      sections: hs.data?.length ? (hs.data as HomeSection[]) : fallbackSections,
      testimonials: (tm.data as Testimonial[] | null) ?? [],
      faqs: ((fq.data as Faq[] | null) ?? []).map((f) => ({ ...f, links: f.links ?? [] })),
      events: (ev.data as SiteEvent[] | null) ?? [],
      loading: false,
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const st = state.settings;
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const src = st.icon_url || st.logo_url;
    if (icon && src) {
      icon.href = src;
      icon.type = '';
    }
  }, [state.settings]);

  return createElement(Ctx.Provider, { value: { ...state, reload: load } }, children);
}

export function useSiteContent(): SiteContent {
  return useContext(Ctx);
}

