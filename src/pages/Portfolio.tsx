import { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { useSeo } from '../lib/seo';
import { Gradients } from '../components/sections/shared';
import PageTop from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';

const FILTERS: { label: string; slug: string | null }[] = [
  { label: 'All', slug: null },
  { label: 'Websites', slug: 'web-development' },
  { label: 'Apps', slug: 'software-and-mobile-apps' },
  { label: 'Branding', slug: 'graphic-and-brand-design' },
  { label: 'UI/UX', slug: 'ui-ux-and-product-design' },
  { label: 'Research', slug: 'research-and-development' },
];

export default function Portfolio() {
  const { projects, services, sections, settings } = useSiteContent();
  const [f, setF] = useState<string | null>(null);
  useSeo({ path: '/portfolio', title: 'Our Work & Case Studies', description: 'Projects by Blink Buzz Creation: Prayogya and sample projects that show how we research, design and build.' });
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const list = [...projects].sort((a, b) => Number(a.is_sample) - Number(b.is_sample) || a.sort_order - b.sort_order).filter((p) => !f || p.service_slugs.includes(f));
  const name = (slug: string) => services.find((s) => s.slug === slug)?.title.split(' &')[0] ?? slug;
  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Work' }]}
        chip="Our work"
        title={<>Some things we've<br /><em>brought to life.</em></>}
        lead="Our own projects, plus clearly labelled samples that show how we would approach common problems. Client case studies are added here as projects launch."
      />
      <section className="blk" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="work-filters" role="group" aria-label="Filter projects">
            {FILTERS.map((x) => <button key={x.label} type="button" className={f === x.slug ? 'on' : ''} aria-pressed={f === x.slug} onClick={() => setF(x.slug)}>{x.label}</button>)}
          </div>
          <div className="pgrid">
            {list.map((p, i) => (
              <Link key={p.slug} to={`/portfolio/${p.slug}`} className={`pcard2${i === 0 && !f && !p.is_sample ? ' wide' : ''}`}>
                <div className="im" style={{ backgroundImage: p.image_url ? `url(${p.image_url})` : undefined }}>{p.is_sample && <span className="lab">Sample project</span>}</div>
                <div className="bd">
                  <span className="tg">{p.tagline}</span>
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  <div className="chips">{p.service_slugs.slice(0, 4).map((s) => <span key={s}>{name(s)}</span>)}</div>
                  <span className="more">Read the case study →</span>
                </div>
              </Link>
            ))}
            {!list.length && <p style={{ color: '#68756C' }}>No projects in this category yet.</p>}
          </div>
        </div>
      </section>
      <Contact c={{ ...contact, title: 'Have a project like these?' }} services={services} settings={settings} />
    </div>
  );
}
