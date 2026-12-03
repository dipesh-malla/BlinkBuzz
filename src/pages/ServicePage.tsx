import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import ProjectCard from '../components/ProjectCard';
import { ClosingCta, Container, Faqs, PageHero, QuoteButton } from '../components/ui';
import { serviceBySlug, useSiteContent } from '../lib/content';
import { SITE_URL, useSeo } from '../lib/seo';
import { track } from '../lib/analytics';
import NotFound from './NotFound';

/**
 * One template for every service page, in the order set by the requirements (section 6.1):
 * outcome headline → who it's for → what's offered → how it runs → what you receive →
 * (engagement models, technology) → proof → trust → questions → related services → closing prompt.
 */
export default function ServicePage() {
  const { slug = '' } = useParams();
  const { services, projects, settings, loading } = useSiteContent();
  const s = serviceBySlug(services, slug);
  const proof = projects.filter((p) => p.service_slugs.includes(slug)).slice(0, 2);
  const related = (s?.related_slugs ?? []).map((r) => serviceBySlug(services, r)).filter(Boolean);

  useSeo({
    path: `/services/${slug}`,
    title: s?.seo_title || s?.title,
    description: s?.seo_description || s?.summary,
    jsonLd: s && {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.title,
      description: s.summary,
      serviceType: s.title,
      areaServed: 'Worldwide',
      provider: { '@type': 'Organization', name: settings.legal_name, url: SITE_URL },
      url: `${SITE_URL}/services/${s.slug}`,
    },
  });

  useEffect(() => {
    if (s) track('service_view', { service: s.slug });
  }, [s]);

  if (!s) return loading ? <div className="min-h-screen" /> : <NotFound />;

  return (
    <>
      {/* 1. Outcome headline with the enquiry button */}
      <PageHero
        crumbs={[{ to: '/', label: 'Home' }, { to: '/services', label: 'Services' }, { label: s.title }]}
        title={s.headline || s.title}
        intro={s.summary}
      >
        <div className="flex flex-wrap items-center gap-4">
          <QuoteButton service={s.slug}>Get a quote for {s.title.toLowerCase().startsWith('ui') ? s.title : s.title.toLowerCase()}</QuoteButton>
          {settings.show_timelines && s.timeline && (
            <span className="inline-flex items-center gap-2 text-sm text-moss"><Icon name="clock" className="h-4 w-4" />{s.timeline}</span>
          )}
        </div>
      </PageHero>

      {/* 2. Who it is for */}
      {s.for_whom.length > 0 && (
        <section className="pb-20">
          <Container>
            <div className="grid gap-8 border-t border-forest/10 pt-12 lg:grid-cols-12">
              <h2 className="font-display text-2xl font-semibold tracking-tight lg:col-span-3">Who it's for</h2>
              <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-9">
                {s.for_whom.map((w) => (
                  <li key={w} className="flex gap-3 text-lg leading-snug">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-citrus" aria-hidden="true" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      )}

      {/* 3. What is offered */}
      {s.offerings.length > 0 && (
        <section className="bg-sage py-20 sm:py-28">
          <Container>
            <h2 className="display max-w-[16ch] text-[clamp(2rem,4.4vw,3.6rem)] font-bold">What we offer</h2>
            <div className={`mt-12 grid gap-4 sm:grid-cols-2 ${s.offerings.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-4'}`}>
              {s.offerings.map((o) => (
                <article key={o.title} className={`flex flex-col rounded-[22px] bg-white ${s.offerings.length === 4 ? 'p-8 sm:p-10' : 'p-6'}`}>
                  <h3 className={`font-display font-semibold tracking-tight ${s.offerings.length === 4 ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{o.title}</h3>
                  <p className="mt-3 leading-relaxed text-forest/70">{o.text}</p>
                </article>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 4. How the work runs */}
      {s.process.length > 0 && (
        <section className="bg-forest py-20 text-ivory sm:py-28">
          <Container>
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <h2 className="display text-[clamp(2rem,4.4vw,3.6rem)] font-bold lg:col-span-7">How the work runs</h2>
              <p className="text-ivory/65 lg:col-span-4 lg:col-start-9">
                {s.process_loop ? 'Testing feeds back into the design, so it is a loop rather than a straight line.' : 'Each step ends with something you can see and approve.'}
                {settings.show_timelines && s.timeline ? ` ${s.timeline}` : ''}
              </p>
            </div>
            <ol className={`relative mt-14 grid gap-px overflow-hidden rounded-[24px] bg-ivory/10 sm:grid-cols-2 ${s.process.length >= 6 ? 'lg:grid-cols-3' : 'lg:grid-cols-5'}`}>
              {s.process.map((p, i) => (
                <li key={p.name} className="bg-forest p-7">
                  <span className="font-display text-sm text-citrus">Step {i + 1}{s.process_loop && i === s.process.length - 2 ? ' · loops back' : ''}</span>
                  <h3 className="display mt-3 text-2xl font-bold">{p.name}</h3>
                  <p className="mt-2 leading-relaxed text-ivory/70">{p.text}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {/* 5. What the client receives (+ engagement models, technology) */}
      {(s.deliverables.length > 0 || s.engagement.length > 0) && (
        <section className="py-20 sm:py-28">
          <Container className="grid gap-16 lg:grid-cols-12">
            {s.deliverables.length > 0 && (
              <div className="lg:col-span-5">
                <h2 className="display text-[clamp(2rem,4vw,3.2rem)] font-bold">What you receive</h2>
                <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-3 py-4 text-lg">
                      <Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-citrus-dark" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="space-y-12 lg:col-span-6 lg:col-start-7">
              {s.engagement.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Ways to work with us</h2>
                  <div className="mt-6 space-y-3">
                    {s.engagement.map((e) => (
                      <div key={e.name} className="rounded-2xl bg-white p-6">
                        <h3 className="font-display text-lg font-semibold">{e.name}</h3>
                        <p className="mt-1 text-forest/75">{e.text}</p>
                        <p className="mt-2 text-sm text-moss">{e.when}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {s.technology.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Technology we use</h2>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.technology.map((t) => <li key={t} className="rounded-full bg-sage px-4 py-2 text-sm font-medium">{t}</li>)}
                  </ul>
                </div>
              )}
              {s.trust.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">How we look after you</h2>
                  <ul className="mt-5 space-y-3">
                    {s.trust.map((t) => (
                      <li key={t} className="flex items-start gap-3"><Icon name="shield" className="mt-0.5 h-5 w-5 shrink-0 text-forest" />{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Container>
        </section>
      )}

      {/* 6. Proof */}
      {proof.length > 0 && (
        <section className="bg-forest py-20 text-ivory sm:py-28">
          <Container>
            <h2 className="display max-w-[16ch] text-[clamp(2rem,4.4vw,3.6rem)] font-bold">Work that shows how we do it</h2>
            <div className="mt-12 grid gap-10 md:grid-cols-2">
              {proof.map((p) => <ProjectCard key={p.id} p={p} services={services} dark />)}
            </div>
          </Container>
        </section>
      )}

      {/* 7. Questions buyers ask */}
      {s.faqs.length > 0 && (
        <section className="py-20 sm:py-28">
          <Container className="grid gap-10 lg:grid-cols-12">
            <h2 className="display text-[clamp(2rem,4vw,3.2rem)] font-bold lg:col-span-4">Questions buyers ask</h2>
            <div className="lg:col-span-8"><Faqs items={s.faqs} /></div>
          </Container>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) }} />
        </section>
      )}

      {/* 8. Related services */}
      {related.length > 0 && (
        <section className="bg-sage py-20 sm:py-24">
          <Container className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="display text-[clamp(1.8rem,3.6vw,2.8rem)] font-bold">How it connects</h2>
              {s.related && <p className="mt-5 text-lg leading-relaxed text-forest/75">{s.related}</p>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {related.map((r) => (
                <Link key={r!.slug} to={`/services/${r!.slug}`} className="group flex items-start gap-4 rounded-2xl bg-white p-6 transition hover:-translate-y-0.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest text-ivory"><Icon name={r!.icon} className="h-5 w-5" /></span>
                  <span>
                    <span className="block font-display text-lg font-semibold group-hover:underline">{r!.title}</span>
                    <span className="mt-1 block text-sm text-moss">{r!.summary}</span>
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 9. Closing prompt */}
      <ClosingCta title={`Ready to talk about ${s.title.toLowerCase().startsWith('ui') ? s.title : s.title.toLowerCase()}?`} service={s.slug} />
    </>
  );
}
