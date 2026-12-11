import { Link } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { childrenOf, pillarDef, pillars, projectPillars, servicePath } from '../lib/services';
import { Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';

const STRIP = [
  { k: 'Research', t: 'Research shows what is worth building.' },
  { k: 'Design', t: 'Design shapes how it works and looks.' },
  { k: 'Build', t: 'Development builds it, tests it and keeps it running.' },
];

/** Services landing page: three services as equal cards, each listing its sub-pages, so any page is one more click away. */
export default function Services() {
  const { services, sections, settings, projects } = useSiteContent();
  const main = pillars(services);
  useSeo({
    path: '/services',
    title: 'Our Services: Software Development, Product Design and R&D in Nepal',
    description: 'Blink Buzz Creation researches ideas, designs products and builds them: product and software development, product design, and research and development, from Kathmandu.',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: main.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: SITE_URL + servicePath(s) })) }],
  });
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const latest = [...projects].sort((a, b) => Number(a.is_sample) - Number(b.is_sample) || Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order)[0];

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Services' }]}
        chip="Our services"
        title={<>Our <em>services.</em></>}
        lead="Blink Buzz is a software and digital product company in Kathmandu. We research ideas, design products and build them. Pick one service, or work with us from start to finish."
        art={
          <div className="collage three" aria-hidden="true">
            {main.map((s) => <Link key={s.slug} to={servicePath(s)} tabIndex={-1}>{s.image_url && <img src={s.image_url} alt="" />}<span>{s.title}</span></Link>)}
          </div>
        }
      >
        <div className="acts">
          <Link to="/contact" className="btn orange">Start a project <span className="ar">→</span></Link>
          <a href="#all" className="tl">See the three services</a>
        </div>
      </PageTop>

      <section className="blk" id="all" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <div className="pill3">
            {main.map((s, i) => {
              const kids = childrenOf(services, s.slug);
              return (
                <article key={s.slug}>
                  <Link to={servicePath(s)} className="im" tabIndex={-1} aria-hidden="true">{s.image_url && <img src={s.image_url} alt="" loading="lazy" />}</Link>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <h2><Link to={servicePath(s)}>{s.title}</Link></h2>
                  <p>{s.summary}</p>
                  {kids.length > 0 ? (
                    <ul aria-label={`${s.title} pages`}>
                      {kids.map((k) => <li key={k.slug}><Link to={servicePath(k)}>{k.title}</Link></li>)}
                    </ul>
                  ) : (
                    <ul className="plain" aria-label={`${s.title} covers`}>
                      {(pillarDef(s.slug)?.tags ?? []).map((t) => <li key={t}><span>{t}</span></li>)}
                    </ul>
                  )}
                  <Link to={servicePath(s)} className="btn dark">Explore <span className="ar" aria-hidden="true">→</span></Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="blk">
        <div className="wrap">
          <div className="strip3">
            <Orbit style={{ right: -150, top: -170 }} size={420} light small={false} dot={[380, 380]} />
            <h2>One team, from first<br />question to launch.</h2>
            <ol>
              {STRIP.map((x, i) => <li key={x.k}><span>{String(i + 1).padStart(2, '0')}</span><b>{x.k}</b><p>{x.t}</p></li>)}
            </ol>
          </div>
        </div>
      </section>

      {latest && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Our work" title={latest.is_sample ? 'See how we work.' : 'Latest case study.'} text={<>Our own projects, plus labelled samples. <Link to="/work" style={{ fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>See all work</Link></>} />
            <Link to={`/work/${latest.slug}`} className="pcard2 wide">
              <div className="im" style={{ backgroundImage: latest.image_url ? `url(${latest.image_url})` : undefined }}>{latest.is_sample && <span className="lab">Sample project</span>}</div>
              <div className="bd">
                <span className="tg">{projectPillars(services, latest).map((x) => x.title).join(' · ') || latest.tagline}</span>
                <h3>{latest.name}</h3>
                <p>{latest.summary}</p>
                <span className="more">Read the case study →</span>
              </div>
            </Link>
          </div>
        </section>
      )}

      <Contact c={{ ...contact, title: "Let's talk." }} services={services} settings={settings} />
    </div>
  );
}
