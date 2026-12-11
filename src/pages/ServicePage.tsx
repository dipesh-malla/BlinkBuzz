import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { track } from '../lib/analytics';
import { childrenOf, findService, pillarDef, pillars, projectUses, servicePath } from '../lib/services';
import { Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';
import NotFound from './NotFound';

const RECEIVE_ICONS = ['📄', '🧪', '🧭', '📊'];

/**
 * One template for main services and their sub-pages.
 * Main service: intro → its sub-pages as cards → how the work runs → related case study → contact.
 * Sub-page: tagline → what we do → how we work → what you receive → case study → questions → other pages in this service → contact.
 * Every block hides itself when it has no content.
 */
export default function ServicePage() {
  const { parent, slug = '' } = useParams();
  const { services, settings, projects, sections, loading } = useSiteContent();
  const exact = services.find((x) => x.slug === slug && (parent ? x.parent === parent : !x.parent));
  const moved = exact ? undefined : findService(services, slug);
  const s = exact;
  const main = s && (s.parent ? services.find((x) => x.slug === s.parent && !x.parent) : s);
  const def = pillarDef(main?.slug ?? '');
  const kids = s && !s.parent ? childrenOf(services, s.slug) : [];
  const siblings = s?.parent ? childrenOf(services, s.parent).filter((x) => x.slug !== s.slug) : [];
  const isRd = main?.slug === 'research-and-development';
  const [open, setOpen] = useState(0);
  const [zoom, setZoom] = useState<string | null>(null);
  const work = s ? projects.filter((p) => projectUses(services, p, s.slug)).sort((a, b) => Number(a.is_sample) - Number(b.is_sample)).slice(0, 2) : [];
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const n = pillars(services).findIndex((x) => x.slug === main?.slug);
  const path = s ? servicePath(s) : `/services/${parent ? `${parent}/` : ''}${slug}`;
  const crumbs = s ? [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Services' },
    ...(s.parent && main ? [{ to: servicePath(main), label: main.title }] : []),
    { label: s.title },
  ] : [];

  useSeo({
    path,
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
        url: SITE_URL + path,
        ...(kids.length
          ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: s.title, itemListElement: kids.map((k) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: k.title, description: k.summary, url: SITE_URL + servicePath(k) } })) } }
          : s.offerings.length ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: s.title, itemListElement: s.offerings.map((o) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.title, description: o.text } })) } } : {}),
      },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: SITE_URL + (c.to ?? path).replace(/^\/$/, '') })) },
    ],
  });
  useEffect(() => {
    if (s) track('service_view', { service: s.slug });
    setOpen(0);
  }, [s]);

  // old flat addresses and sub-pages opened without their main service move to the right address
  if (!s && moved) return <Navigate to={servicePath(moved)} replace />;
  if (!s || !main) return loading ? <div className="min-h-screen" /> : <NotFound />;

  const sub = !!s.parent;
  const processTitle = def?.process_title ?? 'How the work runs';

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={crumbs}
        chip={sub ? s.summary : `Service ${String(n + 1).padStart(2, '0')}`}
        title={s.title}
        lead={s.headline || s.summary}
        art={
          <div className="art" aria-hidden="true">
            <Orbit style={{ right: -40, top: -20 }} size={420} dot={[60, 70]} small={false} />
            <div className={`frame${s.image_url?.includes('bulb') ? ' photo' : ''}`}>{s.image_url && <img src={s.image_url} alt="" />}</div>
            {settings.show_timelines && s.timeline && <div className="tagc" style={{ left: 0, bottom: 40, maxWidth: 260 }}><b>Typical timeline</b>{s.timeline}</div>}
          </div>
        }
      >
        <div className="acts">
          <a href="#contact" className="btn orange">Start a project <span className="ar">→</span></a>
          <a href={kids.length ? '#pages' : '#included'} className="tl">{kids.length ? def?.children_title ?? 'What we do' : "What's included"}</a>
        </div>
      </PageTop>

      {kids.length > 0 && (
        <section className="blk" id="pages" style={{ paddingTop: 30 }}>
          <div className="wrap">
            <BlockHead chip={s.title} title={def?.children_title ?? 'What we do'} text={s.summary} />
            <div className={`slist${kids.length === 2 ? ' two' : ''}`}>
              {kids.map((k) => (
                <Link key={k.slug} to={servicePath(k)} className="srow">
                  <div className="im">{k.image_url && <img src={k.image_url} alt="" loading="lazy" />}</div>
                  <div>
                    <h3>{k.title}</h3>
                    <p>{k.summary}</p>
                    {k.items.length > 0 && <div className="tags">{k.items.slice(0, 5).map((t) => <span key={t}>{t}</span>)}</div>}
                    <span className="more">View page <i aria-hidden="true">→</i></span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.for_whom.length > 0 && (
        <section className="blk" style={{ paddingTop: kids.length ? undefined : 30 }}>
          <div className="wrap">
            <BlockHead chip="Who it's for" title="Is this right for you?" text={sub ? undefined : s.summary} />
            <ul className="who4">{s.for_whom.map((w) => <li key={w}><i aria-hidden="true">✓</i>{w}</li>)}</ul>
          </div>
        </section>
      )}

      {s.offerings.length > 0 && (
        <section className="blk" id="included">
          <div className="wrap">
            <div className="incl">
              <Orbit style={{ right: -160, top: -160 }} size={440} light small={false} dot={[400, 400]} />
              <BlockHead dark chip={sub ? 'What we do' : "What's included"} title={<>What we can<br />do for you.</>} text={s.related || undefined} />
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
            <BlockHead chip={sub ? 'How we work' : 'Our process'} title={sub ? 'How we work.' : `${processTitle}.`} text="You see progress at every step, and nothing moves on until you're happy with the step before." />
            <ol className="steprow">
              {s.process.map((p, i) => <li key={p.name}><span className="dot">{String(i + 1).padStart(2, '0')}</span><h4>{p.name}</h4><p>{p.text}</p></li>)}
            </ol>
          </div>
        </section>
      )}

      {isRd && s.deliverables.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="What you receive" title="What you get at the end." text={settings.show_timelines && s.timeline ? s.timeline : undefined} />
            <div className="rcv">
              {s.deliverables.map((d, i) => <div key={d}><span aria-hidden="true">{RECEIVE_ICONS[i % RECEIVE_ICONS.length]}</span><p>{d}</p></div>)}
            </div>
          </div>
        </section>
      )}

      {((!isRd && s.deliverables.length > 0) || s.technology.length > 0 || s.trust.length > 0) && (
        <section className="blk">
          <div className="wrap">
            <div className={`gets${isRd || !s.deliverables.length ? ' solo' : ''}`}>
              {!isRd && s.deliverables.length > 0 && (
                <div className="card2">
                  <h3>What you receive</h3>
                  <ul>{s.deliverables.map((d) => <li key={d}><i aria-hidden="true">✓</i>{d}</li>)}</ul>
                </div>
              )}
              <div className="side">
                {!isRd && settings.show_timelines && s.timeline && <div><div className="lab">Typical timeline</div><div className="big">{s.timeline}</div></div>}
                {s.technology.length > 0 && <div><div className="lab">Tools we use</div><div className="chips">{s.technology.map((t) => <span key={t}>{t}</span>)}</div></div>}
                {s.trust.length > 0 && <div><div className="lab">Our promise</div><ul>{s.trust.map((t) => <li key={t}><i aria-hidden="true">✓</i>{t}</li>)}</ul></div>}
              </div>
            </div>
          </div>
        </section>
      )}

      {s.gallery.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Samples" title="Some of our work." text="Shown with our clients' permission. Click a picture to see it larger." />
            <div className="sgal">
              {s.gallery.map((g) => <button key={g} type="button" onClick={() => setZoom(g)} aria-label="View larger"><img src={g} alt="" loading="lazy" /></button>)}
            </div>
            {zoom && (
              <div className="lightbox" role="dialog" aria-modal="true" aria-label="Sample" onClick={() => setZoom(null)} onKeyDown={(e) => e.key === 'Escape' && setZoom(null)}>
                <img src={zoom} alt="" />
                <button type="button" autoFocus onClick={() => setZoom(null)}>Close ✕</button>
              </div>
            )}
          </div>
        </section>
      )}

      {work.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Case study" title="Where we've done this." />
            <div className="pgrid">
              {work.map((p) => (
                <Link key={p.slug} to={`/work/${p.slug}`} className="pcard2">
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

      {siblings.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip={main.title} title={`More in ${main.title}.`} />
            <div className="rel3">
              {siblings.map((r) => (
                <Link key={r.slug} to={servicePath(r)}>
                  <span className="im">{r.image_url && <img src={r.image_url} alt="" loading="lazy" />}</span>
                  <span><b>{r.title}</b><span>{r.summary}</span></span>
                  <i aria-hidden="true">→</i>
                </Link>
              ))}
              <Link to={servicePath(main)}>
                <span className="im">{main.image_url && <img src={main.image_url} alt="" loading="lazy" />}</span>
                <span><b>All of {main.title}</b><span>{main.summary}</span></span>
                <i aria-hidden="true">→</i>
              </Link>
            </div>
          </div>
        </section>
      )}

      <Contact c={{ ...contact, title: isRd ? 'Tell us what you want to find out.' : "Let's talk." }} services={services} settings={settings} preset={s.slug} />
    </div>
  );
}
