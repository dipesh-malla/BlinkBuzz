import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase, supabaseReady } from './supabase';
import type { Faq, PageSeo, Post, Project, Service, Settings, TeamMember, Testimonial } from './types';
import { fallbackSections, type HomeSection } from './home';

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

const S = (slug: string, grp: Service['grp'], title: string, summary: string, icon: string, i: number): Service => ({
  id: `fallback-${slug}`, slug, grp, title, summary, headline: summary, icon, items: [], for_whom: [], offerings: [], process: [], process_loop: false,
  timeline: '', deliverables: [], engagement: [], technology: [], trust: [], faqs: [], related: '', related_slugs: [], seo_title: '', seo_description: '', sort_order: i, published: true,
});

/** Mirrors the services table, used only if Supabase can't be reached. */
export const fallbackServices: Service[] = [
  { ...S('research-and-development', 'rd', 'Research & Development', 'Feasibility studies, prototypes and technical research before you invest in a full build.', 'search', 0), image_url: '/img/bulb-v2.webp' },
  { ...S('web-development', 'core', 'Web Development', 'Modern, fast and scalable web solutions.', 'code', 1), image_url: '/img/svc-web-v2.webp' },
  { ...S('software-and-mobile-apps', 'core', 'Software & Mobile App Development', 'Custom apps for real-world impact.', 'phone', 2), image_url: '/img/svc-app-v2.webp' },
  { ...S('graphic-and-brand-design', 'core', 'Graphic & Brand Identity Design', 'Build a strong brand presence.', 'spark', 3), image_url: '/img/svc-brand-v2.webp' },
  { ...S('ui-ux-and-product-design', 'core', 'UI/UX & Product Design', 'Design experiences people love.', 'pen', 4), image_url: '/img/svc-uiux-v2.webp' },
  { ...S('testing-and-quality-assurance', 'core', 'Software Testing & Quality Assurance', 'Deliver reliable and bug-free products.', 'shield', 5), image_url: '/img/svc-qa-v2.webp' },
  { ...S('seo-and-website-optimization', 'core', 'SEO & Website Optimization', 'Get found. Grow faster.', 'chart', 6), image_url: '/img/svc-seo-v2.webp' },
  { ...S('website-maintenance-and-support', 'core', 'Website Maintenance & Technical Support', 'Keep your digital presence at its best.', 'gear', 7), image_url: '/img/svc-maint-v2.webp' },
];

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
  loading: supabaseReady,
  reload: () => {},
};

const Ctx = createContext<SiteContent>(initial);

const fixService = (x: Service): Service => ({
  ...x,
  items: x.items ?? [], for_whom: x.for_whom ?? [], offerings: x.offerings ?? [], process: x.process ?? [], deliverables: x.deliverables ?? [],
  engagement: x.engagement ?? [], technology: x.technology ?? [], trust: x.trust ?? [], faqs: x.faqs ?? [], related_slugs: x.related_slugs ?? [],
});

/** Loads all public content once and shares it with every page. Data is small, so one fetch keeps navigation instant. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<SiteContent, 'reload'>>(initial);

  const load = useCallback(async () => {
    if (!supabaseReady) return;
    const [s, sv, p, t, po, seo, hs, tm, fq] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('services').select('*').eq('published', true).not('slug', 'is', null).order('sort_order'),
      supabase.from('projects').select('*').eq('published', true).not('slug', 'is', null).order('sort_order'),
      supabase.from('team_members').select('*').eq('published', true).order('sort_order'),
      supabase.from('posts').select('id, slug, title, excerpt, cover_url, category, author, published, published_at, seo_description').eq('published', true).order('published_at', { ascending: false }).limit(60),
      supabase.from('page_seo').select('*'),
      supabase.from('home_sections').select('key, kind, position, visible, removed_at, content').is('removed_at', null).order('position'),
      supabase.from('testimonials').select('*').eq('published', true).order('featured', { ascending: false }).order('sort_order'),
      supabase.from('faqs').select('*').eq('published', true).order('sort_order'),
    ]);
    setState({
      settings: s.data ? { ...fallbackSettings, ...(s.data as Settings) } : fallbackSettings,
      services: sv.data?.length ? (sv.data as Service[]).map(fixService) : fallbackServices,
      projects: ((p.data as Project[] | null) ?? []).map((x) => ({ ...x, service_slugs: x.service_slugs ?? [], metrics: x.metrics ?? [], gallery: x.gallery ?? [] })),
      team: (t.data as TeamMember[] | null) ?? [],
      posts: ((po.data as Post[] | null) ?? []).map((x) => ({ ...x, body: '' })),
      seo: Object.fromEntries(((seo.data as PageSeo[] | null) ?? []).map((r) => [r.path, r])),
      sections: hs.data?.length ? (hs.data as HomeSection[]) : fallbackSections,
      testimonials: (tm.data as Testimonial[] | null) ?? [],
      faqs: ((fq.data as Faq[] | null) ?? []).map((f) => ({ ...f, links: f.links ?? [] })),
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

export const serviceBySlug = (services: Service[], slug: string) => services.find((s) => s.slug === slug);
