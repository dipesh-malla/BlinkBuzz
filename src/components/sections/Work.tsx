import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Project, Service } from '../../lib/types';
import { FILTERS_FROM, pillars, projectUses, shortName } from '../../lib/services';
import { Btn, Chip, Lines } from './shared';

type C = { label: string; title: string; text: string; cta_label: string; limit: number; screen_image: string; phone_image: string };

export default function Work({ c, projects, services }: { c: C; projects: Project[]; services: Service[] }) {
  const [f, setF] = useState<string | null>(null);
  const sorted = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order);
  const shown = sorted.filter((p) => !f || projectUses(services, p, f)).slice(0, Number(c.limit) || 3);
  const showFilters = projects.length >= FILTERS_FROM;
  return (
    <section className="sol" id="work" style={{ paddingTop: 110 }}>
      <svg className="deco" style={{ right: -60, top: 0, width: 460, height: 700 }} viewBox="0 0 460 700" aria-hidden="true">
        <path d="M460 0 C 320 80, 380 240, 260 340 C 160 420, 140 560, 220 700 L460 700 Z" fill="#E2E9DF" opacity=".9" />
        <path d="M460 160 C 380 220, 400 330, 330 420 C 280 486, 270 560, 300 640" fill="none" stroke="url(#rOr)" strokeWidth="34" strokeLinecap="round" />
      </svg>
      <div className="wrap">
        <div className="panel work-panel">
          <div className="work">
            <div className="devs" aria-hidden="true">
              <div className="rib ribbon" />
              <div className="mlap big"><div className="l"><div className="s" style={{ backgroundImage: `url(${c.screen_image})` }} /></div><div className="k" /></div>
              <div className="mph big"><div className="s" style={{ backgroundImage: `url(${c.phone_image})` }} /></div>
            </div>
            <div>
              <div className="wk-h"><div><Chip>{c.label}</Chip><h2><Lines text={c.title} /></h2></div></div>
              {showFilters && (
                <div className="filters" role="group" aria-label="Filter projects by service">
                  {[{ slug: null as string | null, title: 'All' }, ...pillars(services)].map((x) => (
                    <button key={x.title} type="button" className={f === x.slug ? 'on' : ''} aria-pressed={f === x.slug} onClick={() => setF(x.slug)}>{x.slug ? shortName(x as Service) : x.title}</button>
                  ))}
                </div>
              )}
              <p className="wp">{c.text}</p>
              <div className="tiles">
                {shown.map((p, i) => {
                  const light = i % 3 === 1;
                  return (
                    <Link key={p.slug} to={`/work/${p.slug}`} className={`tile${light ? ' light' : ''}`} style={{ backgroundImage: p.image_url ? `url(${p.image_url})` : undefined }}>
                      {p.is_sample && <span className="lab">Sample project</span>}
                      <b>{p.name}</b>
                      <span className="sm">{p.tagline}</span>
                    </Link>
                  );
                })}
                {!shown.length && <p className="wp" style={{ gridColumn: '1 / -1' }}>No projects in this category yet.</p>}
              </div>
              <Btn to="/work" style={{ marginTop: 22, padding: '11px 20px', fontSize: 13 }}>{c.cta_label}</Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
