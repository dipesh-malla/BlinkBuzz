import { Btn, Chip, Dots } from './shared';

type C = { label: string; hook_1: string; hook_2: string; hook_3: string; body_1: string; body_2: string; image: string; quote: string; quote_by: string; chapters: { when: string; title: string; text: string }[]; cta_label: string };

export default function Story({ c, hideCta = false }: { c: C; hideCta?: boolean }) {
  return (
    <section className="story" id="story">
      <Dots style={{ right: 40, top: 90, width: 320, height: 240 }} />
      <div className="wrap">
        <Chip>{c.label}</Chip>
        <div className="intro" style={{ marginTop: 22 }}>
          <h2 className="hook">{c.hook_1}<br /><span>{c.hook_2}</span> <em>{c.hook_3}</em></h2>
          <div>
            <p>{c.body_1}</p>
            {c.body_2 && <p style={{ marginTop: 14 }}>{c.body_2}</p>}
          </div>
        </div>
        <div className="band">
          <img src={c.image} alt="" loading="lazy" />
          {c.quote && <div className="q">{c.quote}<small>{c.quote_by}</small></div>}
        </div>
        <ol className="chapters">
          {c.chapters.map((x, i) => (
            <li key={x.title} className={`chap${i === c.chapters.length - 1 ? ' now' : ''}`}>
              <span className="dot">{String(i + 1).padStart(2, '0')}</span>
              <div className="when">{x.when}</div>
              <h4>{x.title}</h4>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>
        {!hideCta && c.cta_label && <div className="cta"><Btn to="/about" tone="dark">{c.cta_label}</Btn></div>}
      </div>
    </section>
  );
}
