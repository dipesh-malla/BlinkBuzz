import { Link, useParams } from 'react-router-dom';
import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Contact from '../components/sections/Contact';
import NotFound from './NotFound';
import { findService, projectPillars, servicePath } from '../lib/services';

const host = (u: string) => { try { return new URL(u).host; } catch { return u; } };

/** Case study: problem, approach, result, with images. */
export default function ProjectPage() {
  const { slug = '' } = useParams();
  const { projects, services, sections, settings, loading } = useSiteContent();
  const p = projects.find((x) => x.slug === slug);
  useSeo({
    path: `/work/${slug}`,
    title: p ? `${p.name}${p.is_sample ? ' (sample project)' : ' case study'}` : undefined,
    description: p?.seo_description || p?.summary,
    image: p?.image_url,
    jsonLd: p && [
      { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, description: p.summary, url: `${SITE_URL}/work/${p.slug}`, ...(p.image_url ? { image: SITE_URL + p.image_url } : {}), creator: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Blink Buzz Creation' } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Work', item: `${SITE_URL}/work` },
        { '@type': 'ListItem', position: 3, name: p.name, item: `${SITE_URL}/work/${p.slug}` },
      ] },
    ],
  });
  if (!p) return loading ? <div className="min-h-screen" /> : <NotFound />;
  const used = p.service_slugs.map((s) => findService(services, s)).filter((x): x is NonNullable<typeof x> => !!x);
  const tags = projectPillars(services, p);
  const snap = [
    { k: 'Client industry', v: p.industry },
    { k: 'Services used', v: used.map((u) => u.title).join(', ') },
    { k: 'Team', v: p.team },
    { k: 'Duration', v: p.duration },
    { k: 'Tools', v: p.tools.join(', ') },
  ].filter((x) => x.v);
  const more = projects.filter((x) => x.id !== p.id).slice(0, 2);
  const contact = withDefaults<any>(sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!);
  const story = [
    { k: 'The challenge', v: p.problem },
    { k: 'What we did', v: p.approach },
    { k: p.is_sample ? 'How we would measure it' : 'The result', v: p.result },
  ].filter((x) => x.v);
  const steps = p.steps.filter((x) => x.title || x.text);
  const hero = p.image_url || p.gallery[0];
  const gallery = p.gallery.filter((g) => g !== hero);

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { to: '/work', label: 'Work' }, { label: p.name }]}
        chip={tags.map((t) => t.title).join(' · ') || p.tagline}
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
        {p.url && (
          <div className="acts">
            <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn orange">Visit {host(p.url)} <span className="ar" aria-hidden="true">↗</span></a>
            <a href="#contact" className="tl">Start a project like this</a>
          </div>
        )}
        <div className="meta">
          {p.client && <div>Client<b>{p.client}</b></div>}
          {p.year && <div>Year<b>{p.year}</b></div>}

          {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">Website<b>{host(p.url)} ↗</b></a>}
        </div>
      </PageTop>

      {snap.length > 0 && (
        <section className="blk" style={{ paddingTop: 30 }}>
          <div className="wrap">
            <dl className="snap" aria-label="Snapshot">{snap.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>)}</dl>
          </div>
        </section>
      )}

      {story.length > 0 && (
        <section className="blk" style={{ paddingTop: 30 }}>
          <div className="wrap">
            <div className="cs">
              {story.map((x, i) => (
                <div key={x.k} className={`row${i === story.length - 1 ? ' dark' : ''}`}>
                  <div className="k"><b>{i + 1}</b><h3>{x.k}</h3></div>
                  <div>
                    <p>{x.v}</p>
                    {x.k === 'What we did' && steps.length > 0 && (
                      <ol className="csteps">
                        {steps.map((st, j) => (
                          <li key={st.title + j}>
                            {st.image && <img src={st.image} alt="" loading="lazy" />}
                            <div className="c"><span>Step {j + 1}</span><h4>{st.title}</h4>{st.text && <p>{st.text}</p>}</div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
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
            <div className="metrics big">{p.metrics.map((m) => <div key={m.label}><b>{m.value}</b><span>{m.label}</span></div>)}</div>
          </div>
        </section>
      )}

      {p.quote && (
        <section className="blk">
          <div className="wrap">
            <figure className="cquote">
              <blockquote>“{p.quote.replace(/^[“"]|[”"]$/g, '')}”</blockquote>
              {p.quote_by && <figcaption><b>{p.quote_by.split(',')[0]}</b>{p.quote_by.includes(',') ? `, ${p.quote_by.split(',').slice(1).join(',').trim()}` : ''}</figcaption>}
            </figure>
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
            <BlockHead chip="Related service" title="The services behind it." />
            <div className="rel3">
              {used.slice(0, 3).map((r) => (
                <Link key={r.slug} to={servicePath(r)}>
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
                <Link key={x.slug} to={`/work/${x.slug}`} className="pcard2">
                  <div className="im" style={{ backgroundImage: x.image_url ? `url(${x.image_url})` : undefined, height: 240 }}>{x.is_sample && <span className="lab">Sample project</span>}</div>
                  <div className="bd"><span className="tg">{x.tagline}</span><h3>{x.name}</h3><span className="more">Read the case study →</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Contact c={{ ...contact, title: 'Start a project like this.' }} services={services} settings={settings} preset={used[0]?.slug} />
    </div>
  );
}
