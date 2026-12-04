import { Link, useParams } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';
import NotFound from './NotFound';

const host = (u: string) => { try { return new URL(u).host; } catch { return u; } };

/** Case study: problem, approach, result, with images. */
export default function ProjectPage() {
  const { slug = '' } = useParams();
  const { projects, services, sections, settings, loading } = useSiteContent();
  const p = projects.find((x) => x.slug === slug);
  useSeo({
    path: `/portfolio/${slug}`,
    title: p ? `${p.name}${p.is_sample ? ' (sample project)' : ' case study'}` : undefined,
    description: p?.seo_description || p?.summary,
    image: p?.image_url,
    jsonLd: p && [
      { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, description: p.summary, url: `${SITE_URL}/portfolio/${p.slug}`, ...(p.image_url ? { image: SITE_URL + p.image_url } : {}), creator: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Blink Buzz Creation' } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/portfolio` },
        { '@type': 'ListItem', position: 3, name: p.name, item: `${SITE_URL}/portfolio/${p.slug}` },
      ] },
    ],
  });
  if (!p) return loading ? <div className="min-h-screen" /> : <NotFound />;
  const used = p.service_slugs.map((s) => services.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
  const more = projects.filter((x) => x.id !== p.id).slice(0, 2);
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const story = [
    { k: 'The problem', v: p.problem },
    { k: 'Our approach', v: p.approach },
    { k: p.is_sample ? 'How we would measure it' : 'The result', v: p.result },
  ].filter((x) => x.v);
  const hero = p.image_url || p.gallery[0];
  const gallery = p.gallery.filter((g) => g !== hero);

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { to: '/portfolio', label: 'Work' }, { label: p.name }]}
        chip={p.tagline}
        badge={p.is_sample ? 'Sample project: shows how we work, not a real client' : undefined}
        title={p.name}
        lead={p.summary}
        art={
          hero ? (
            <div className="art" aria-hidden="true">
              <Orbit style={{ right: -40, top: -20 }} size={420} dot={[60, 70]} small={false} />
              <div className="frame photo"><img src={hero} alt="" /></div>
            </div>
          ) : undefined
        }
      >
        <div className="meta">
          {p.client && <div>Client<b>{p.client}</b></div>}
          {p.year && <div>Year<b>{p.year}</b></div>}
          {used.length > 0 && <div>Services<b>{used.map((u) => u.title.split(' &')[0]).join(', ')}</b></div>}
          {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">Website<b>{host(p.url)} ↗</b></a>}
        </div>
      </PageTop>

      {story.length > 0 && (
        <section className="blk" style={{ paddingTop: 30 }}>
          <div className="wrap">
            <div className="cs">
              {story.map((x, i) => (
                <div key={x.k} className={`row${i === story.length - 1 ? ' dark' : ''}`}>
                  <div className="k"><b>{i + 1}</b><h3>{x.k}</h3></div>
                  <p>{x.v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {p.metrics.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Results" title="What changed." />
            <div className="metrics">{p.metrics.map((m) => <div key={m.label}><b>{m.value}</b><span>{m.label}</span></div>)}</div>
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <div className="gal">{gallery.map((g) => <img key={g} src={g} alt={p.name} loading="lazy" />)}</div>
          </div>
        </section>
      )}

      {used.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="Services used" title="What we did." />
            <div className="rel3">
              {used.slice(0, 3).map((r) => (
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

      {more.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="More work" title="Keep exploring." />
            <div className="pgrid">
              {more.map((x) => (
                <Link key={x.slug} to={`/portfolio/${x.slug}`} className="pcard2">
                  <div className="im" style={{ backgroundImage: x.image_url ? `url(${x.image_url})` : undefined, height: 240 }}>{x.is_sample && <span className="lab">Sample project</span>}</div>
                  <div className="bd"><span className="tg">{x.tagline}</span><h3>{x.name}</h3><span className="more">Read the case study →</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Contact c={{ ...contact, title: 'Want something like this?' }} services={services} settings={settings} preset={p.service_slugs[0]} />
    </div>
  );
}
