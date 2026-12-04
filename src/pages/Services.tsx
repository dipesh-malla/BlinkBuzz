import { Link } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections, type SectionKind } from '../lib/home';
import { useSeo } from '../lib/seo';
import { Gradients } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Rnd from '../components/sections/Rnd';
import Process from '../components/sections/Process';
import Contact from '../components/sections/Contact';

export default function Services() {
  const { services, sections, settings } = useSiteContent();
  useSeo({ path: '/services', title: 'Services: Web, App, Software & Design in Nepal', description: 'Web development, mobile apps and software, brand identity, UI/UX design, software testing, SEO and maintenance, with research and development built in. Blink Buzz Creation, Kathmandu.' });
  const sec = (k: SectionKind) => withDefaults<any>(sections.find((x) => x.kind === k) ?? fallbackSections.find((x) => x.kind === k)!);
  const list = services.filter((s) => s.grp !== 'rd');
  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { label: 'Services' }]}
        chip="Our services"
        title={<>Everything you need to <em>move forward.</em></>}
        lead="Seven services from one team, with research and development built into every project. Pick one, or let us put the right ones together for you."
        art={
          <div className="collage" aria-hidden="true">
            {list.slice(0, 4).map((s) => <Link key={s.slug} to={`/services/${s.slug}`} tabIndex={-1}>{s.image_url && <img src={s.image_url} alt="" />}<span>{s.title.split(' &')[0].split(' (')[0]}</span></Link>)}
          </div>
        }
      >
        <div className="acts">
          <a href="#all" className="btn dark">See all services <span className="ar">→</span></a>
          <Link to="/contact#form" className="tl">Not sure? Ask us</Link>
        </div>
      </PageTop>

      <section className="blk" id="all" style={{ paddingTop: 40 }}>
        <div className="wrap">
          <BlockHead chip="What we do" title={<>Seven services,<br />one team.</>} text="Each service has its own page with what's included, how the work runs, what you receive and typical timelines." />
          <div className="slist">
            {list.map((s, i) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="srow">
                <div className="im">{s.image_url && <img src={s.image_url} alt="" loading="lazy" />}</div>
                <div>
                  <div className="n">{String(i + 1).padStart(2, '0')}</div>
                  <h3>{s.title}</h3>
                  <p>{s.headline || s.summary}</p>
                  <div className="tags">{s.offerings.slice(0, 3).map((o) => <span key={o.title}>{o.title}</span>)}</div>
                  <span className="more">View service <i aria-hidden="true">→</i></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Rnd c={sec('rnd')} />
      <div style={{ height: 40 }} />
      <Process c={sec('process')} />
      <Contact c={sec('contact')} services={services} settings={settings} />
    </div>
  );
}
