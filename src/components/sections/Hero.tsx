import { Link } from 'react-router-dom';
import { Btn, Dots, Orbit } from './shared';

type C = { eyebrow: string; title_1: string; title_2: string; title_3: string; lead: string; cta_label: string; cta_link: string; cta2_label: string; cta2_link: string; facts: { text: string }[]; note_title: string; note_text: string; screen_title: string };

/** Splits "Better Together." into the dark and orange halves used on the device screens. */
function screenWords(t: string) {
  const w = t.trim().split(/\s+/);
  return w.length > 1 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : [t, ''];
}

export default function Hero({ c }: { c: C }) {
  const [s1, s2] = screenWords(c.screen_title);
  const eyebrow = c.eyebrow.split('•').map((x) => x.trim()).filter(Boolean);
  return (
    <section className="hero">
      <div className="wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            {eyebrow.map((e, i) => (
              <span key={e}>{i > 0 && ' • '}{i === eyebrow.length - 1 && eyebrow.length > 1 ? <b>{e}</b> : e}</span>
            ))}
          </div>
          <h1>
            {c.title_1}
            <br />
            <span className="o">{c.title_2}</span> {c.title_3}
          </h1>
          <p className="lead">{c.lead}</p>
          <div className="ctas">
            <Btn to={c.cta_link} tone="dark">{c.cta_label}</Btn>
            <Link to={c.cta2_link} className="play"><span aria-hidden="true">▶</span>{c.cta2_label}</Link>
          </div>
          <div className="base">{c.facts.map((f) => <span key={f.text}>{f.text}</span>)}</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-ribbon ribbon" />
          <svg className="deco nomask" style={{ left: 120, top: -30, width: 640, height: 330, zIndex: 2 }} viewBox="0 0 640 330">
            <path d="M40 300 C 120 120, 260 40, 420 60 C 520 72, 590 120, 620 190" fill="none" stroke="url(#rOr)" strokeWidth="44" strokeLinecap="round" />
            <path d="M40 300 C 120 120, 260 40, 420 60 C 520 72, 590 120, 620 190" fill="none" stroke="url(#rOrHi)" strokeWidth="10" strokeLinecap="round" transform="translate(0 -12)" />
          </svg>
          <div className="pedestal"><div className="shadow" /><div className="front" /><div className="top" /></div>
          <div className="spark">✦</div>
          <div className="laptop">
            <div className="lid"><div className="screen"><div className="mini">
              <div className="mn"><b>BlinkBuzz<span style={{ color: '#F28A3D' }}>.</span></b><span>Home &nbsp; Services &nbsp; Work &nbsp; About</span><span className="pill">Let's Talk</span></div>
              <h5>{s1}<br /><em>{s2}</em></h5>
              <div className="ml">Design, software and technology from one team that already works well together.</div>
              <div className="mb">Start a Project →</div>
              <div className="mi ribbon" />
              <div className="strip"><i /><i /><i /></div>
            </div></div></div>
            <div className="kb" />
          </div>
          <div className="phone"><div className="ps">
            <div className="notch" />
            <div className="mini"><div className="mn" style={{ paddingTop: 20 }}><b>BlinkBuzz<span style={{ color: '#F28A3D' }}>.</span></b><span>☰</span></div></div>
            <h6>{s1}<br /><em>{s2}</em></h6>
            <div className="pp">One team for design, software and growth.</div>
            <div className="pb">Start →</div>
            <div className="pi ribbon" />
          </div></div>
          <div className="sticky">{c.note_title}<span>{c.note_text}</span></div>
          <div className="ball" style={{ left: 150, top: 420, width: 26, height: 26, background: 'radial-gradient(circle at 35% 30%,#FFC08A,#F28A3D 55%,#B85A18)' }} />
        </div>
      </div>
      <Orbit style={{ left: -150, top: -140 }} size={320} />
      <svg className="hero-waves" viewBox="0 0 1440 230" preserveAspectRatio="none" aria-hidden="true" style={{ height: 260 }}>
        <path d="M760 140 C 980 40, 1200 120, 1440 20 L1440 230 L760 230 Z" fill="url(#rGr)" opacity=".9" />
        <path d="M0 120 C 220 40, 420 170, 700 120 C 960 74, 1180 150, 1440 70 L1440 230 L0 230 Z" fill="#E2E9DF" />
        <path d="M0 170 C 260 110, 520 210, 800 170 C 1060 132, 1260 196, 1440 150 L1440 230 L0 230 Z" fill="#CFDACB" opacity=".75" />
        <path d="M0 200 C 300 170, 600 226, 900 204 C 1140 186, 1320 214, 1440 196 L1440 230 L0 230 Z" fill="#F5F3EC" />
      </svg>
      <Dots style={{ left: -20, bottom: 70, width: 240, height: 200 }} />
    </section>
  );
}
