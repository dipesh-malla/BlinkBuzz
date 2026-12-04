import { Btn, Lines } from './shared';

type C = { label: string; title: string; text: string; cta_label: string; steps: { title: string; text: string }[] };

const ICONS = [
  <path key="a" d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />,
  <path key="b" d="M4 20l4-1 11-11-3-3L5 16l-1 4ZM14 6l3 3" />,
  <path key="c" d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  <g key="d"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></g>,
  <g key="e"><path d="M5 19c1-4 3-7 7-9 2-1 5-2 7-2 0 2-1 5-2 7-2 4-5 6-9 7M5 19l3-3M9 15l-3-3" /><circle cx="15" cy="9" r="1.5" /></g>,
  <g key="f"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="m14 7 3-3 3 3" stroke="#F28A3D" /></g>,
];

export default function Process({ c }: { c: C }) {
  return (
    <section className="proc" id="process">
      <svg className="deco nomask" style={{ right: -170, top: -70, width: 360, height: 300, zIndex: 3 }} viewBox="0 0 360 300" aria-hidden="true">
        <path d="M360 20 C 260 30, 200 90, 230 150 C 260 210, 200 260, 120 290" fill="none" stroke="url(#rOr)" strokeWidth="40" strokeLinecap="round" />
        <path d="M360 20 C 260 30, 200 90, 230 150" fill="none" stroke="url(#rOrHi)" strokeWidth="10" strokeLinecap="round" transform="translate(-8 0)" />
      </svg>
      <svg className="wave" viewBox="0 0 1440 380" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stopColor="#1A3127" /><stop offset=".55" stopColor="#14251D" /><stop offset="1" stopColor="#1D3529" /></linearGradient></defs>
        <path d="M0 40 C 240 -10, 460 70, 700 40 C 940 12, 1160 -6, 1440 20 L1440 90 L0 90 Z" fill="#CFDACB" opacity=".7" />
        <path d="M0 70 C 240 10, 420 80, 640 60 C 880 38, 1060 0, 1260 40 C 1340 56, 1400 50, 1440 36 L1440 330 C 1260 380, 1080 330, 860 350 C 620 372, 380 320, 180 344 C 100 354, 40 352, 0 346 Z" fill="url(#pg)" />
        <path d="M0 70 C 240 10, 420 80, 640 60 C 880 38, 1060 0, 1260 40" fill="none" stroke="#CFDACB" strokeOpacity=".35" strokeWidth="10" />
        <path d="M0 300 C 260 250, 480 330, 760 300 C 1000 276, 1220 330, 1440 290" fill="none" stroke="#2E5A3E" strokeOpacity=".6" strokeWidth="18" />
      </svg>
      <div className="wrap">
        <div>
          <div className="eyebrow">{c.label}</div>
          <h2><Lines text={c.title} /></h2>
          <p>{c.text}</p>
          {c.cta_label && <Btn to="/services">{c.cta_label}</Btn>}
        </div>
        <ol className="steps">
          {c.steps.slice(0, 6).map((s, i) => (
            <li className="step" key={s.title}>
              <div className="n"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#14251D" strokeWidth="2" aria-hidden="true">{ICONS[i % ICONS.length]}</svg></div>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
