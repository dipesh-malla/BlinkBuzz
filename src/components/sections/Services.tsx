import { Link } from 'react-router-dom';
import type { Service } from '../../lib/types';
import { childrenOf, pillarDef, pillars, servicePath, shortName } from '../../lib/services';
import { Dots, Orbit } from './shared';

type C = { label: string; title: string; text: string; cta_label: string };

export default function Services({ c, services }: { c: C; services: Service[] }) {
  const list = pillars(services);
  return (
    <section className="svc" id="services">
      <svg className="deco" style={{ right: -40, top: 40, width: 760, height: 760 }} viewBox="0 0 760 760" aria-hidden="true">
        <path d="M760 40 C 560 20, 380 120, 300 260 C 220 400, 80 470, 0 640 L0 760 L760 760 Z" fill="url(#rSg)" opacity=".45" />
        <path d="M760 520 C 640 560, 560 660, 420 700 C 330 726, 250 720, 180 760" fill="none" stroke="url(#rGr)" strokeWidth="70" strokeLinecap="round" />
        <path d="M760 600 C 660 640, 600 700, 520 760" fill="none" stroke="#CFDACB" strokeWidth="26" strokeLinecap="round" opacity=".8" />
      </svg>
      <div className="wrap">
        <div className="blob">
          <svg className="shape" viewBox="0 0 560 760" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1F3A2D" /><stop offset="1" stopColor="#14251D" /></linearGradient></defs>
            <path d="M120 40 C 260 -10, 420 40, 520 110 C 600 170, 520 300, 540 420 C 560 560, 500 700, 360 730 C 230 760, 120 720, 70 640 C 20 560, 40 450, 30 340 C 20 220, -10 90, 120 40 Z" fill="url(#bg)" />
          </svg>
          <Orbit style={{ left: -130, bottom: -90 }} light />
          <Dots style={{ left: 250, top: 40, width: 180, height: 140 }} light />
          <div className="in">
            <div className="eyebrow">{c.label}</div>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
          </div>
        </div>

        <div className="bento three">
          {list.map((s, i) => {
            // sub-pages first, topped up from the coverage list so every card floats about five names
            const names = [...new Set([...childrenOf(services, s.slug).map(shortName), ...(pillarDef(s.slug)?.tags ?? [])])].slice(0, 5);
            return (
              <Link key={s.slug} to={servicePath(s)} className="card c-pill">
                <div className="vis">
                  {s.image_url && <img className="svimg" src={s.image_url} alt="" loading="lazy" />}
                  <ul className="floats" aria-label={`Includes: ${names.join(', ')}`}>
                    {names.map((n, j) => <li key={n} className={`f${j}`} style={{ animationDelay: `${(i * 0.7 + j * 0.9) % 4}s` }}>{n}</li>)}
                  </ul>
                </div>
                <div className="txt">
                  <div className="num">{String(i + 1).padStart(2, '0')}.</div>
                  <h3>{s.title}</h3>
                  <p>{s.summary}</p>
                </div>
                <span className="go" aria-hidden="true">→</span>
              </Link>
            );
          })}
          <Link to="/services" className="allsvc">{c.cta_label} <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
