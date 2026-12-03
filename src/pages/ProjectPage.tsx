import { Link, useParams } from 'react-router-dom';
import { ClosingCta, Container, Crumbs } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';
import NotFound from './NotFound';

const host = (u: string) => { try { return new URL(u).host; } catch { return u; } };

/** Case study template (FR-5): problem, approach, result, with images and results summary. */
export default function ProjectPage() {
  const { slug = '' } = useParams();
  const { projects, services, loading } = useSiteContent();
  const p = projects.find((x) => x.slug === slug);
  useSeo({ path: `/portfolio/${slug}`, title: p?.name, description: p?.seo_description || p?.summary, image: p?.image_url });
  if (!p) return loading ? <div className="min-h-screen" /> : <NotFound />;
  const used = p.service_slugs.map((s) => services.find((x) => x.slug === s)).filter(Boolean);
  const more = projects.filter((x) => x.id !== p.id).slice(0, 2);
  const word = p.name.split('·')[0].trim();

  return (
    <>
      <section className="pb-12 pt-32 sm:pt-40">
        <Container>
          <Crumbs items={[{ to: '/', label: 'Home' }, { to: '/portfolio', label: 'Work' }, { label: p.name }]} />
          {p.is_sample && <p className="mt-6 inline-block rounded-full bg-citrus/20 px-3 py-1 text-sm font-semibold text-citrus-dark">Sample project: shows how we work, not a named client</p>}
          <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.6rem,6.4vw,5.4rem)] font-bold">{p.name}</h1>
          <p className="mt-5 max-w-2xl text-xl leading-relaxed text-forest/70">{p.tagline || p.summary}</p>
          <dl className="mt-10 grid gap-6 border-t border-forest/10 pt-8 sm:grid-cols-4">
            {p.client && (<div><dt className="text-sm text-moss">Client</dt><dd className="mt-1 font-medium">{p.client}</dd></div>)}
            {p.year && (<div><dt className="text-sm text-moss">Year</dt><dd className="mt-1 font-medium">{p.year}</dd></div>)}
            {used.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="text-sm text-moss">Services</dt>
                <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1 font-medium">{used.map((s) => <Link key={s!.slug} to={`/services/${s!.slug}`} className="underline decoration-forest/20 underline-offset-4 hover:decoration-citrus">{s!.title}</Link>)}</dd>
              </div>
            )}
          </dl>
        </Container>
      </section>

      <Container>
        <div className="relative aspect-[16/9] overflow-hidden rounded-[32px] bg-forest">
          {p.image_url ? <img src={p.image_url} alt={`${p.name} cover`} className="h-full w-full object-cover" /> : (
            <div className="absolute inset-0 flex items-end p-10">
              <span className="absolute -right-12 -top-16 h-80 w-80 rounded-full bg-citrus" aria-hidden="true" />
              <span className="display relative text-[clamp(4rem,12vw,10rem)] font-bold leading-none text-ivory">{word}</span>
            </div>
          )}
        </div>
      </Container>

      {p.metrics.length > 0 && (
        <Container className="mt-12">
          <dl className="grid gap-6 sm:grid-cols-3">
            {p.metrics.map((m) => (
              <div key={m.label} className="rounded-3xl bg-white p-8">
                <dd className="display text-5xl font-bold">{m.value}</dd>
                <dt className="mt-2 text-moss">{m.label}</dt>
              </div>
            ))}
          </dl>
        </Container>
      )}

      <section className="py-20 sm:py-28">
        <Container className="space-y-16">
          {([['The problem', p.problem], ['Our approach', p.approach], ['The result', p.result]] as const).filter(([, t]) => t).map(([h, t]) => (
            <div key={h} className="grid gap-6 lg:grid-cols-12">
              <h2 className="display text-3xl font-bold lg:col-span-4">{h}</h2>
              <p className="whitespace-pre-line text-lg leading-relaxed text-forest/80 lg:col-span-7 lg:col-start-6">{t}</p>
            </div>
          ))}
          {p.url && (
            <div className="lg:pl-[41.666%]">
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 font-semibold text-ivory">Visit {host(p.url)}</a>
            </div>
          )}
        </Container>
      </section>

      {p.gallery.length > 0 && (
        <Container className="pb-24">
          <div className="grid gap-4 md:grid-cols-2">
            {p.gallery.map((g, i) => <img key={g} src={g} alt={`${p.name} screen ${i + 1}`} loading="lazy" className={`w-full rounded-[24px] object-cover ${i === 0 ? 'md:col-span-2' : ''}`} />)}
          </div>
        </Container>
      )}

      {more.length > 0 && (
        <section className="bg-white py-20">
          <Container>
            <h2 className="display text-3xl font-bold">More work</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {more.map((m) => (
                <Link key={m.id} to={`/portfolio/${m.slug}`} className="rounded-2xl bg-ivory p-6 hover:bg-sage">
                  <p className="font-display text-xl font-semibold">{m.name}</p>
                  <p className="mt-1 text-moss">{m.tagline}</p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
      <ClosingCta />
    </>
  );
}
