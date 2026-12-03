import { useEffect, useState } from 'react';
import { supabase, supabaseReady } from './supabase';
import type { Project, Service, Settings, TeamMember } from './types';

/** Used until Supabase answers, or if it can't be reached, so the page is never blank. */
export const fallbackSettings: Settings = {
  id: 1,
  company_name: 'BlinkBuzz',
  legal_name: 'Blink Buzz Creation',
  hero_kicker: 'Blink Buzz Creation · Kathmandu',
  hero_title: 'We build things people show up for.',
  hero_highlight: 'show up',
  hero_subtitle:
    'Blink Buzz Creation is a Kathmandu company that designs events, competitions and digital work for young people and the teams that back them.',
  about_title: 'About BlinkBuzz',
  about_body:
    'BlinkBuzz started with a simple idea: the best way to learn is to build something real, with a deadline and an audience. Our first major project is the NIRX hackathon series, where students take on problems drawn from a real industry.',
  mission: 'Give young builders in Nepal real problems, real mentors and a real stage.',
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
    name: 'NIRX · Prayogya',
    tagline: 'Hackathon series by BlinkBuzz',
    summary:
      'A long-running hackathon series where each edition is built around a real industry problem. Edition 01 is for Grade 11–12 students in Kathmandu on 30 January 2027.',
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
    services: [],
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
        settings: (s.data as Settings | null) ?? fallbackSettings,
        services: (sv.data as Service[] | null) ?? [],
        projects: (p.data as Project[] | null) ?? fallbackProjects,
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
