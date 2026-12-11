import { useMemo, useState } from 'react';
import { findService, pathFor } from '../../lib/services';
import { Link } from 'react-router-dom';
import type { Faq as FaqT, Service } from '../../lib/types';
import { Btn, Chip, Orbit, Lines } from './shared';

type C = { label: string; title: string; lead: string; still_title: string; still_text: string };

export default function Faq({ c, faqs, services }: { c: C; faqs: FaqT[]; services: Service[] }) {
  const home = faqs.filter((f) => f.on_home);
  const cats = useMemo(() => {
    const m = new Map<string, number>();
    faqs.forEach((f) => m.set(f.category, (m.get(f.category) ?? 0) + 1));
    return [...m.entries()];
  }, [faqs]);
  const [cat, setCat] = useState<string | null>(null);
  const shown = (cat ? faqs.filter((f) => f.category === cat) : home).slice(0, 8);
  const [open, setOpen] = useState<string | null | undefined>(undefined); // undefined = first one open
  const titleOf = (slug: string) => findService(services, slug)?.title ?? slug;
  if (!faqs.length) return null;
  return (
    <section className="faqs" id="faq">
      <Orbit style={{ right: -150, top: 40 }} size={380} dot={[40, 96]} small={false} />
      <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
        <div className="fgrid">
          <div>
            <Chip>{c.label}</Chip>
            <h2><Lines text={c.title} /></h2>
            <p className="lead">{c.lead}</p>
            <div className="fcats" role="group" aria-label="Question topics">
              <button type="button" className={!cat ? 'on' : ''} aria-pressed={!cat} onClick={() => { setCat(null); setOpen(undefined); }}>All questions <em>{faqs.length}</em></button>
              {cats.map(([k, n]) => (
                <button type="button" key={k} className={cat === k ? 'on' : ''} aria-pressed={cat === k} onClick={() => { setCat(k); setOpen(undefined); }}>{k} <em>{n}</em></button>
              ))}
            </div>
            <div className="fask">
              <Orbit style={{ right: -60, bottom: -70 }} size={180} dot={[60, 60]} small={false} />
              <b>{c.still_title}</b><p>{c.still_text}</p>
              <Btn to="/contact#form" tone="dark">Ask us directly</Btn>
            </div>
          </div>
          <div className="facc">
            {shown.map((f, i) => {
              const isOpen = open === undefined ? i === 0 : open === f.id;
              return (
                <div key={f.id} className={`fi${isOpen ? ' open' : ''}`}>
                  <button type="button" className="fq" aria-expanded={isOpen} aria-controls={`faq-${f.id}`} onClick={() => setOpen(isOpen ? null : f.id)}>
                    <span><span className="cat">{f.category}</span><h4>{f.question}</h4></span>
                    <span className="pm" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="ans" id={`faq-${f.id}`}>
                      {f.answer.split('\n').filter(Boolean).map((p, i) => <p key={i} style={i ? { marginTop: 10 } : undefined}>{p}</p>)}
                      {f.links.length > 0 && <div className="links">{f.links.map((l) => <Link key={l} to={pathFor(services, l)}>{titleOf(l)}</Link>)}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
