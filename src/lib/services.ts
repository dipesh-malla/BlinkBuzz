/**
 * Three main services, each with its own sub-pages:
 *   /services/<main>            the main service page
 *   /services/<main>/<sub>      a sub-page
 * Older links used flat addresses (/services/web-development); LEGACY maps them to the new ones,
 * so old links, saved project tags and FAQ links keep working.
 */
import map from './service-map.json';
import type { Project, Service } from './types';

export type PillarDef = (typeof map.pillars)[number];
export const PILLARS: PillarDef[] = map.pillars;
export const LEGACY = map.legacy as unknown as Record<string, [string, string]>;
const SHORT = map.short as Record<string, string>;

export const pillarDef = (slug: string) => PILLARS.find((p) => p.slug === slug);

const blank = (p: PillarDef, i: number): Service => ({
  id: `pillar-${p.slug}`, slug: p.slug, grp: 'pillar', parent: null, gallery: [], image_url: p.image_url, title: p.title, summary: p.summary, headline: p.headline,
  icon: p.icon, items: [], for_whom: [], offerings: [], process: p.process, process_loop: false, timeline: '', deliverables: [], engagement: [], technology: [],
  trust: [], faqs: [], related: '', related_slugs: [], seo_title: '', seo_description: '', sort_order: i * 10, published: true,
});

/**
 * Turns rows from the services table into the three-level tree. Works with the old flat rows too
 * (before the database is moved over), so the site never breaks in between.
 */
export function buildTree(rows: Service[]): Service[] {
  const list = rows.map((r): Service => {
    const base = { ...r, gallery: r.gallery ?? [] };
    if (r.parent) return { ...base, grp: 'sub' };
    const old = LEGACY[r.slug];
    if (old) return { ...base, slug: old[1], parent: old[0], grp: 'sub' };
    return { ...base, parent: null, grp: 'pillar' };
  });
  for (const [i, p] of PILLARS.entries()) if (!list.some((s) => s.slug === p.slug && !s.parent)) list.push(blank(p, i));
  const rank = (s: Service) => {
    const i = PILLARS.findIndex((p) => p.slug === (s.parent ?? s.slug));
    return i === -1 ? PILLARS.length : i;
  };
  return list.sort((a, b) => rank(a) - rank(b) || Number(!!a.parent) - Number(!!b.parent) || a.sort_order - b.sort_order);
}

export const pillars = (all: Service[]) => all.filter((s) => !s.parent);
export const childrenOf = (all: Service[], slug: string) => all.filter((s) => s.parent === slug);

/** Address of a service page. */
export const servicePath = (s: Pick<Service, 'slug' | 'parent'>) => (s.parent ? `/services/${s.parent}/${s.slug}` : `/services/${s.slug}`);

/** Finds a service by its slug, or by an old flat slug. */
export function findService(all: Service[], slug: string | null | undefined): Service | undefined {
  if (!slug) return undefined;
  return all.find((s) => s.slug === slug) ?? (LEGACY[slug] ? all.find((s) => s.slug === LEGACY[slug][1]) : undefined);
}

export const pathFor = (all: Service[], slug: string) => {
  const s = findService(all, slug);
  return s ? servicePath(s) : '/services';
};

/** The main service a page belongs to (itself, if it is one). */
export function pillarOf(all: Service[], slug: string): Service | undefined {
  const s = findService(all, slug);
  if (!s) return undefined;
  return s.parent ? all.find((x) => x.slug === s.parent && !x.parent) : s;
}

/** Main services a project used, in the standard order. */
export function projectPillars(all: Service[], p: Project): Service[] {
  const out: Service[] = [];
  for (const slug of p.service_slugs) {
    const pl = pillarOf(all, slug);
    if (pl && !out.includes(pl)) out.push(pl);
  }
  return out.sort((a, b) => PILLARS.findIndex((x) => x.slug === a.slug) - PILLARS.findIndex((x) => x.slug === b.slug));
}

/** True when the project used this service or any page under it. */
export function projectUses(all: Service[], p: Project, slug: string): boolean {
  return p.service_slugs.some((x) => {
    const s = findService(all, x);
    return !!s && (s.slug === slug || s.parent === slug);
  });
}

/** Services a visitor can pick on forms: every sub-page, plus main services that have no published sub-pages. */
export function pickable(all: Service[]): Service[] {
  return pillars(all).flatMap((p) => {
    const kids = childrenOf(all, p.slug);
    return kids.length ? kids : [p];
  });
}

export const shortName = (s: Pick<Service, 'slug' | 'title'>) => SHORT[s.slug] ?? pillarDef(s.slug)?.short ?? s.title;

/** Old flat address → new address, for redirects. */
export const legacyRedirects = () => Object.entries(LEGACY).map(([old, [parent, slug]]) => [`/services/${old}`, `/services/${parent}/${slug}`] as const);

/** Work filters only help once there is enough work to filter; below this they mostly show empty lists. */
export const FILTERS_FROM = 6;
