import { Link } from 'react-router-dom';
import { Btn, Chip, Orbit } from './shared';

type C = { label: string; title_1: string; title_2: string; lead: string; image: string; tag1_title: string; tag1_text: string; tag2_title: string; tag2_text: string; items: { title: string; text: string }[]; cta_label: string; link_label: string };

export default function Rnd({ c }: { c: C }) {
  return (
    <section className="rnd" id="research">
      <div className="wrap">
        <div className="rbox">
          <Orbit style={{ right: -140, top: -150 }} size={440} light small={false} dot={[400, 400]} />
          <div className="art" aria-hidden="true">
            <svg className="orbit" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }} width="420" height="420" viewBox="0 0 300 300">
              <g fill="none" stroke="#F5F3EC" strokeOpacity=".16"><circle cx="150" cy="150" r="146" strokeDasharray="2 6" /><circle cx="150" cy="150" r="126" /></g>
              <circle cx="246" cy="60" r="7" fill="#F28A3D" /><circle cx="40" cy="214" r="5" fill="#E2E9DF" />
            </svg>
            <div className="ph" style={{ backgroundImage: `url(${c.image})` }} />
            <div className="tag" style={{ left: 0, top: 70 }}><b>{c.tag1_title}</b>{c.tag1_text}</div>
            <div className="tag" style={{ right: 0, bottom: 62 }}><b>{c.tag2_title}</b>{c.tag2_text}</div>
          </div>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <Chip dark>{c.label}</Chip>
            <h2>{c.title_1}<br /><em>{c.title_2}</em></h2>
            <p className="lead">{c.lead}</p>
            <div className="rlist">
              {c.items.map((x) => (
                <div key={x.title}><i aria-hidden="true">{x.title.charAt(0)}</i><strong>{x.title}</strong><span>{x.text}</span></div>
              ))}
            </div>
            <div className="acts">
              <Btn to="/contact?service=research-and-development#form">{c.cta_label}</Btn>
              <Link to="/services/research-and-development">{c.link_label}</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
