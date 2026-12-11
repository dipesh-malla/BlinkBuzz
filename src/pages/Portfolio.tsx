import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { useSeo } from '../lib/seo';
import { Gradients } from '../components/sections/shared';
import PageTop from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';
import { FILTERS_FROM, pillars, projectPillars, projectUses } from '../lib/services';

export default function Portfolio() {
  const { projects, services, sections, settings } = useSiteContent();
  const [f, setF] = useState<string | null>(null);
  useSeo({ path: '/work', title: 'Our Work & Case Studies', description: 'Case studies by Blink Buzz Creation: Prayogya and labelled sample projects that show how we research, design and build.' });
  const main = pillars(services);
  const showFilters = projects.length >= FILTERS_FROM;
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const list = [...projects].sort((a, b) => Number(a.is_sample) - Number(b.is_sample) || a.sort_order - b.sort_order).filter((p) => !f || projectUses(services, p, f));
  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Work' }]}
        chip="Our work"
        title={<>Some things we've<br /><em>brought to life.</em></>}
        lead="Our own projects, plus clearly labelled samples that show how we would approach common problems. Client case studies are added here as projects launch."
      >
        <div className="acts"><a href="#contact" className="btn orange">Let's talk <span className="ar">→</span></a></div>
      </PageTop>
      <section className="blk" style={{ paddingTop: 20 }}>
        <div className="wrap">
          {showFilters && (
            <div className="work-filters" role="group" aria-label="Filter case studies by service">
              {[{ slug: null as string | null, title: 'All' }, ...main].map((x) => <button key={x.title} type="button" className={f === x.slug ? 'on' : ''} aria-pressed={f === x.slug} onClick={() => setF(x.slug)}>{x.title}</button>)}
            </div>
          )}
          <div className="pgrid">
            {list.map((p, i) => (
              <Link key={p.slug} to={`/work/${p.slug}`} className={`pcard2${i === 0 && !f && !p.is_sample ? ' wide' : ''}`}>
                <div className="im" style={{ backgroundImage: p.image_url ? `url(${p.image_url})` : undefined }}>{p.is_sample && <span className="lab">Sample project</span>}</div>
                <div className="bd">
                  <span className="tg">{p.tagline}</span>
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  <div className="chips">{projectPillars(services, p).map((s) => <span key={s.slug}>{s.title}</span>)}</div>
                  <span className="more">Read the case study →</span>
                </div>
              </Link>
            ))}
            {!list.length && <p style={{ color: '#68756C' }}>No projects in this category yet.</p>}
          </div>
        </div>
      </section>
      <Contact c={{ ...contact, title: "Let's talk about your project." }} services={services} settings={settings} />
    </div>
  );
}
