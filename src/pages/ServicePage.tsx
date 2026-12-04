import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../styles/home.css';
import { serviceBySlug, useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { track } from '../lib/analytics';
import { Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';
import NotFound from './NotFound';

/** One template for every service: who it's for → what's included → how it runs → what you get → work → questions → related → contact. */
export default function ServicePage() {
  const { slug = '' } = useParams();
  const { services, settings, projects, sections, loading } = useSiteContent();
  const s = serviceBySlug(services, slug);
  const [open, setOpen] = useState(0);
  const related = (s?.related_slugs ?? []).map((r) => serviceBySlug(services, r)).filter((x): x is NonNullable<typeof x> => !!x).slice(0, 3);
  const work = projects.filter((p) => p.service_slugs.includes(slug)).slice(0, 2);
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const n = services.filter((x) => x.grp !== 'rd').findIndex((x) => x.slug === slug);

  useSeo({
    path: `/services/${slug}`,
    title: s?.seo_title || s?.title,
    description: s?.seo_description || s?.summary,
    jsonLd: s && [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: s.title,
        description: s.seo_description || s.summary,
        serviceType: s.title,
        areaServed: ['Nepal', 'Worldwide'],
        provider: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: settings.legal_name, url: SITE_URL },
        url: `${SITE_URL}/services/${s.slug}`,
        ...(s.offerings.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: s.title, itemListElement: s.offerings.map((o) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.title, description: o.text } })) } } : {}),
      },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${SITE_URL}/services` },
        { '@type': 'ListItem', position: 3, name: s.title, item: `${SITE_URL}/services/${s.slug}` },
      ] },
    ],
  });
  useEffect(() => {
    if (s) track('service_view', { service: s.slug });
    setOpen(0);
  }, [s]);

  if (!s) return loading ? <div className="min-h-screen" /> : <NotFound />;
  const rd = s.grp === 'rd';

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { to: '/services', label: 'Services' }, { label: s.title }]}
        chip={rd ? 'Built into every project' : `Service ${String(n + 1).padStart(2, '0')}`}
        title={s.title}
        lead={s.headline || s.summary}
        art={
          <div className="art" aria-hidden="true">
            <Orbit style={{ right: -40, top: -20 }} size={420} dot={[60, 70]} small={false} />
            <div className={`frame${rd ? ' photo' : ''}`}>{s.image_url && <img src={s.image_url} alt="" />}</div>
            {settings.show_timelines && s.timeline && <div className="tagc" style={{ left: 0, bottom: 40, maxWidth: 260 }}><b>Typical timeline</b>{s.timeline}</div>}
          </div>
        }
      >
        <div className="acts">
          <a href="#contact" className="btn orange">Start a project <span className="ar">→</span></a>
          <a href="#included" className="tl">What's included</a>
        </div>
      </PageTop>

      {s.for_whom.length > 0 && (
        <section className="blk" style={{ paddingTop: 30 }}>
          <div className="wrap">
            <BlockHead chip="Who it's for" title="Is this right for you?" text={s.summary} />
            <ul className="who4">{s.for_whom.map((w) => <li key={w}><i aria-hidden="true">✓</i>{w}</li>)}</ul>
          </div>
        </section>
      )}

      {s.offerings.length > 0 && (
        <section className="blk" id="included">
          <div className="wrap">
            <div className="incl">
              <Orbit style={{ right: -160, top: -160 }} size={440} light small={false} dot={[400, 400]} />
              <BlockHead dark chip="What's included" title={<>What we can<br />do for you.</>} text={s.related || undefined} />
              <div className="grid6">
                {s.offerings.map((o, i) => <div key={o.title}><b>{String(i + 1).padStart(2, '0')}</b><strong>{o.title}</strong><span>{o.text}</span></div>)}
              </div>
            </div>
          </div>
        </section>
      )}

      {s.process.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="How it works" title="How the work runs." text="You see progress at every step, and nothing moves on until you're happy with the step before." />
            <ol className="steprow">
              {s.process.map((p, i) => <li key={p.name}><span className="dot">{String(i + 1).padStart(2, '0')}</span><h4>{p.name}</h4><p>{p.text}</p></li>)}
            </ol>
          </div>
        </section>
      )}

      {(s.deliverables.length > 0 || s.technology.length > 0 || s.trust.length > 0) && (
        <section className="blk">
          <div className="wrap">
            <div className="gets">
              <div className="card2">
                <h3>What you receive</h3>
                <ul>{s.deliverables.map((d) => <li key={d}><i aria-hidden="true">✓</i>{d}</li>)}</ul>
              </div>
              <div className="side">
                {settings.show_timelines && s.timeline && <div><div className="lab">Typical timeline</div><div className="big">{s.timeline}</div></div>}
                {s.technology.length > 0 && <div><div className="lab">Tools we use</div><div className="chips">{s.technology.map((t) => <span key={t}>{t}</span>)}</div></div>}
                {s.trust.length > 0 && <div><div className="lab">Our promise</div><ul>{s.trust.map((t) => <li key={t}><i aria-hidden="true">✓</i>{t}</li>)}</ul></div>}
              </div>
            </div>
          </div>
        </section>
      )}

      {work.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Related work" title="Where we've done this." />
            <div className="pgrid">
              {work.map((p) => (
                <Link key={p.slug} to={`/portfolio/${p.slug}`} className="pcard2">
                  <div className="im" style={{ backgroundImage: p.image_url ? `url(${p.image_url})` : undefined }}>{p.is_sample && <span className="lab">Sample project</span>}</div>
                  <div className="bd"><span className="tg">{p.tagline}</span><h3>{p.name}</h3><p>{p.summary}</p><span className="more">Read the case study →</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.faqs.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Questions" title="What people ask us." />
            <div className="faqlist">
              {s.faqs.map((f, i) => {
                const isOpen = open === i;
                return (
                  <div key={f.q} className={`fi${isOpen ? ' open' : ''}`}>
                    <button type="button" className="fq" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                      <span><h4>{f.q}</h4></span><span className="pm" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <div className="ans"><p>{f.a}</p></div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Goes well with" title="Related services." />
            <div className="rel3">
              {related.map((r) => (
                <Link key={r.slug} to={`/services/${r.slug}`}>
                  <span className="im">{r.image_url && <img src={r.image_url} alt="" loading="lazy" />}</span>
                  <span><b>{r.title}</b><span>{r.summary}</span></span>
                  <i aria-hidden="true">→</i>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Contact c={{ ...contact, title: rd ? 'Tell us what you want to find out.' : contact.title }} services={services} settings={settings} preset={s.slug} />
    </div>
  );
}
