import type { SiteEvent } from '../../lib/types';
import { track } from '../../lib/analytics';
import { Lines } from './shared';
import { BlockHead } from './PageTop';

type C = { label: string; title: string; text: string };

const today = () => new Date().toISOString().slice(0, 10);
export const isUpcoming = (e: SiteEvent) => !e.starts_on || (e.ends_on || e.starts_on) >= today();

/** Next events first (soonest at the top), then past ones (latest first). */
export function sortEvents(list: SiteEvent[]): SiteEvent[] {
  const up = list.filter(isUpcoming).sort((a, b) => (a.starts_on ?? '9999').localeCompare(b.starts_on ?? '9999') || a.sort_order - b.sort_order);
  const past = list.filter((e) => !isUpcoming(e)).sort((a, b) => (b.starts_on ?? '').localeCompare(a.starts_on ?? ''));
  return [...up, ...past];
}

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export function when(e: SiteEvent): string {
  const date = e.starts_on ? (e.ends_on && e.ends_on !== e.starts_on ? `${fmt(e.starts_on)} – ${fmt(e.ends_on)}` : fmt(e.starts_on)) : '';
  return [date, e.place].filter(Boolean).join(' · ');
}

/** Adds tracking tags so visits from this site can be counted on the event website. */
export function withUtm(url: string, medium: string, campaign: string): string {
  try {
    const u = new URL(url);
    if (![...u.searchParams.keys()].some((k) => k.startsWith('utm_'))) {
      u.searchParams.set('utm_source', 'blinkbuzz');
      u.searchParams.set('utm_medium', medium);
      u.searchParams.set('utm_campaign', campaign);
    }
    return u.toString();
  } catch {
    return url;
  }
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Events Blink Buzz runs or joins. Each card opens the event's own website in a new tab. */
export default function Events({ c, events, medium = 'homepage' }: { c: C; events: SiteEvent[]; medium?: string }) {
  const list = sortEvents(events.filter((e) => e.url)).slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="blk evts" id="events">
      <div className="wrap">
        <BlockHead chip={c.label} title={<Lines text={c.title} />} text={c.text || undefined} />
        <div className={`evlist${list.length > 1 ? ' many' : ''}`}>
          {list.map((e) => {
            const up = isUpcoming(e);
            return (
              <a
                key={e.id}
                href={withUtm(e.url, medium, slug(e.title))}
                target="_blank"
                rel="noopener noreferrer"
                className="evcard"
                onClick={() => track('event_click', { event: e.title })}
              >
                <div className="im" style={{ backgroundImage: e.image_url ? `url(${e.image_url})` : undefined }} role="img" aria-label={`${e.title} banner`} />
                <div className="tx">
                  <span className={`st${up ? '' : ' past'}`}>{up ? 'Upcoming' : 'Past event'}</span>
                  <h3>{e.title}</h3>
                  {when(e) && <div className="when">{when(e)}</div>}
                  {e.description && <p>{e.description}</p>}
                  <span className="btn orange">{e.button_label || 'Visit event website'} <span className="ar" aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
