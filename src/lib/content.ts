import { useEffect, useState } from 'react';
import { supabase, supabaseReady } from './supabase';
import type { Project, Service, Settings, TeamMember } from './types';

const svc = (title: string, summary: string, icon: string, items: string[], i: number): Service => ({
  id: `fallback-${i}`, title, summary, icon, items, sort_order: i, published: true,
});

/** Mirrors the services table, used if Supabase can't be reached. */
export const fallbackServices: Service[] = [
  svc('Web Development', 'Websites and web apps that load fast, rank well and are easy to run.', 'code', ['Business and corporate websites', 'E-commerce websites', 'Custom web applications', 'Web portals and dashboards', 'CMS development', 'Landing pages', 'Website redesign'], 0),
  svc('Software & Mobile App Development', 'Apps and business software built around how your team actually works.', 'phone', ['Android and iOS applications', 'Cross-platform applications', 'Custom business software', 'ERP and CRM solutions', 'API development and integration', 'SaaS product development'], 1),
  svc('Graphic & Brand Identity Design', 'A brand people recognise, used consistently everywhere it appears.', 'spark', ['Logo design', 'Brand identity systems', 'Brand guidelines', 'Marketing graphics', 'Social media creatives', 'Business stationery', 'Digital brand assets'], 2),
  svc('UI/UX & Product Design', 'Interfaces that make the next step obvious.', 'users', ['Website UI/UX design', 'Mobile app interface design', 'User research', 'Wireframing and prototyping', 'Design systems', 'User journey design', 'Product interface redesign'], 3),
  svc('Software Testing & Quality Assurance', 'Find the bugs before your users do.', 'trophy', ['Manual testing', 'Functional testing', 'Cross-browser testing', 'Mobile application testing', 'API testing', 'Automation testing', 'Performance testing'], 4),
  svc('SEO & Website Optimization', 'Get found, load fast and pass Core Web Vitals.', 'megaphone', ['Technical SEO', 'On-page SEO', 'Website performance optimization', 'Search engine indexing', 'Website audits', 'Core Web Vitals optimization', 'Search visibility improvement'], 5),
  svc('Website Maintenance & Technical Support', 'Updates, fixes and a team to call when something breaks.', 'handshake', ['Website maintenance', 'Bug fixing', 'Website updates', 'Content and functionality updates', 'Technical troubleshooting', 'Ongoing website support'], 6),
];

/** Used until Supabase answers, or if it can't be reached, so the page is never blank. */
export const fallbackSettings: Settings = {
  id: 1,
  company_name: 'BlinkBuzz',
  legal_name: 'Blink Buzz Creation',
  hero_kicker: 'Design, development and digital growth, from Kathmandu to anywhere',
  hero_title: 'Think digital. Build beyond.',
  hero_highlight: '',
  hero_subtitle: 'We turn ideas into digital products people use: websites, apps, brands and the systems behind them.',
  about_title: 'Good ideas need more than good technology.',
  about_body:
    'They need someone to ask what the idea is for, who it serves and what success looks like. BlinkBuzz brings design, engineering and quality testing into one team, so what launches is the thing you actually meant to build.',
  mission: 'Creative thinking, purposeful development and work that holds up after launch.',
  email: 'info@blinkbuzz.com.np',
  phone: '',
  address: 'Kathmandu, Nepal',
  socials: {},
  stats: [],
  hero_image_url: null,
};

export const fallbackProjects: Project[] = [
  {
    id: 'nirx',
    name: 'Prayogya',
    tagline: 'Hackathon series, platform and event brand',
    summary:
      'Our own hackathon series for students in Nepal. We designed the brand, built the website with registration and an admin panel, and run each edition around a real industry problem. Edition 01 is in Kathmandu on 30 January 2027.',
    url: 'https://prayogya.blinkbuzz.com.np',
    image_url: null,
    status: 'upcoming',
    featured: true,
    sort_order: 0,
    published: true,
  },
];

export type SiteContent = {
  settings: Settings;
  services: Service[];
  projects: Project[];
  team: TeamMember[];
  loading: boolean;
};

export function useSiteContent(): SiteContent {
  const [state, setState] = useState<SiteContent>({
    settings: fallbackSettings,
    services: fallbackServices,
    projects: fallbackProjects,
    team: [],
    loading: supabaseReady,
  });

  useEffect(() => {
    if (!supabaseReady) return;
    let alive = true;
    (async () => {
      const [s, sv, p, t] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('services').select('*').eq('published', true).order('sort_order'),
        supabase.from('projects').select('*').eq('published', true).order('sort_order'),
        supabase.from('team_members').select('*').eq('published', true).order('sort_order'),
      ]);
      if (!alive) return;
      setState({
        settings: s.data ? { ...fallbackSettings, ...(s.data as Settings) } : fallbackSettings,
        services: sv.data?.length ? (sv.data as Service[]).map((x) => ({ ...x, items: x.items ?? [] })) : fallbackServices,
        projects: p.error ? fallbackProjects : ((p.data as Project[] | null) ?? []),
        team: (t.data as TeamMember[] | null) ?? [],
        loading: false,
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
