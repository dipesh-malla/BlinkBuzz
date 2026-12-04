import { Link } from 'react-router-dom';
import type { Service } from '../../lib/types';
import { Btn, Dots, Orbit } from './shared';

type C = { label: string; title: string; text: string; cta_label: string };

// Card shapes in the bento grid: two wide cards, three mid cards, then two low cards.
const shape = (i: number) => (i < 2 ? 'c-wide' : i < 5 ? 'c-mid' : 'c-low');

export default function Services({ c, services }: { c: C; services: Service[] }) {
  const list = services.filter((s) => s.grp !== 'rd').slice(0, 7);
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
            <Btn to="/services">{c.cta_label}</Btn>
          </div>
        </div>

        <div className="bento">
          {list.map((s, i) => {
            const n = String(i + 1).padStart(2, '0');
            const img = s.image_url;
            const k = shape(i);
            return (
              <Link key={s.slug} to={`/services/${s.slug}`} className={`card ${k}`}>
                {k === 'c-wide' && img && <div className="vis"><img className="svimg" src={img} alt="" loading="lazy" /></div>}
                {k === 'c-low' && img && <div className="ic"><img src={img} alt="" loading="lazy" /></div>}
                <div className="txt">
                  {k !== 'c-low' && <div className="num">{n}.</div>}
                  <h3>{k === 'c-low' ? `${n}. ${s.title}` : s.title}</h3>
                  <p>{s.summary}</p>
                </div>
                {k === 'c-mid' && img && <div className="vis"><img className="svimg" src={img} alt="" loading="lazy" /></div>}
                <span className="go" aria-hidden="true">→</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
