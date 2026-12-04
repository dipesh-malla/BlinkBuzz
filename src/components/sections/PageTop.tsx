import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Chip, Dots, Orbit } from './shared';

/** Top of every inner page, in the same style as the home hero: crumbs, chip, big heading, text, optional art on the right. */
export default function PageTop({ crumbs, chip, title, lead, children, art, badge }: { crumbs: { to?: string; label: string }[]; chip?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode; art?: ReactNode; badge?: string }) {
  return (
    <section className={`ptop${art ? '' : ' solo'}`}>
      <Orbit style={{ right: -120, top: -110 }} size={360} />
      <Dots style={{ left: -30, bottom: 110, width: 260, height: 200 }} />
      <div className="wrap">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="crumbs" style={{ listStyle: 'none' }}>
              {crumbs.map((c, i) => (
                <li key={c.label} style={{ display: 'flex', gap: 8 }}>
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          {chip && <div style={{ marginTop: 26 }}><Chip>{chip}</Chip></div>}
          {badge && <div><span className="badge">{badge}</span></div>}
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {children}
        </div>
        {art}
      </div>
      <svg className="pwaves" viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 C 240 10, 480 100, 760 64 C 1020 30, 1240 90, 1440 40 L1440 130 L0 130 Z" fill="#E2E9DF" />
        <path d="M0 96 C 300 66, 600 126, 900 100 C 1140 82, 1320 108, 1440 92 L1440 130 L0 130 Z" fill="#F5F3EC" />
      </svg>
    </section>
  );
}

/** A section heading row used on inner pages. */
export function BlockHead({ chip, title, text, dark = false }: { chip: string; title: ReactNode; text?: ReactNode; dark?: boolean }) {
  return (
    <div className={`bh${text ? '' : ' solo'}`}>
      <div><Chip dark={dark}>{chip}</Chip><h2>{title}</h2></div>
      {text && <p>{text}</p>}
    </div>
  );
}
