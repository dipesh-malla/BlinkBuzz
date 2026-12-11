import { useState } from 'react';
import { findService, pathFor } from '../../lib/services';
import { Link } from 'react-router-dom';
import type { Audience } from '../../lib/home';
import type { Service } from '../../lib/types';
import { Btn, Chip, Dots, Lines, Orbit } from './shared';

type C = { label: string; title: string; lead: string; cta_label: string; audiences: Audience[] };

export default function Ambition({ c, services }: { c: C; services: Service[] }) {
  const [on, setOn] = useState(0);
  const list = c.audiences.slice(0, 4);
  const a = list[on] ?? list[0];
  if (!a) return null;
  const titleOf = (slug: string) => findService(services, slug)?.title ?? slug;
  return (
    <section className="amb" id="solutions">
      <svg className="deco" style={{ left: -80, top: 80, width: 520, height: 700 }} viewBox="0 0 520 700" aria-hidden="true">
        <path d="M0 0 C 160 120, 120 300, 220 420 C 320 540, 420 560, 380 700 L0 700 Z" fill="#E2E9DF" />
        <path d="M0 140 C 120 240, 90 380, 160 470 C 230 560, 300 620, 250 700" fill="none" stroke="url(#rGr)" strokeWidth="56" strokeLinecap="round" />
      </svg>
      <Orbit style={{ right: -120, top: 40 }} size={340} dot={[44, 80]} small={false} />
      <div className="wrap">
        <div className="head">
          <div><Chip>{c.label}</Chip><h2><Lines text={c.title} /></h2></div>
          <p>{c.lead}</p>
        </div>
        <div className="pcards" role="tablist" aria-label="Who are you?">
          {list.map((x, i) => (
            <button key={x.title} role="tab" aria-selected={i === on} aria-controls="aud-panel" className={`pcard${i === on ? ' on' : ''}`} onClick={() => setOn(i)}>
              {i === on && <span className="sel" aria-hidden="true">✓</span>}
              <div className="ph" style={{ backgroundImage: `url(${x.image})` }}><span className="num">{String(i + 1).padStart(2, '0')}</span></div>
              <div className="bd"><h4>{x.title}</h4><p>{x.short}</p></div>
            </button>
          ))}
        </div>
        <div className="pdetail" id="aud-panel" role="tabpanel">
          <Dots style={{ right: 30, bottom: 20, width: 260, height: 200 }} light />
          <div className="l">
            <div className="eyebrow-o">For {a.title.toLowerCase()}</div>
            <h3 style={{ marginTop: 12 }}>{a.heading}</h3>
            <p>{a.text}</p>
            <div className="lab">Where we'd usually start</div>
            <div className="chips">{a.services.map((s) => <Link key={s} to={pathFor(services, s)}>{titleOf(s)}</Link>)}</div>
            <Btn to={`/contact?service=${a.services[0] ?? ''}#form`} style={{ marginTop: 30 }}>{c.cta_label}</Btn>
          </div>
          <div className="r">
            <div className="lab" style={{ marginTop: 0, marginBottom: 12 }}>Your first month with us</div>
            <div className="steps3">
              {a.steps.map((s, i) => (
                <div key={s.title}><b>{i + 1}</b><div><strong>{s.title}</strong><span>{s.text}</span></div></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
