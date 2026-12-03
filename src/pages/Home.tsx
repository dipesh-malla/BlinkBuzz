import { Link } from 'react-router-dom';
import Hero from '../components/home/Hero';
import Intro from '../components/home/Intro';
import Solutions from '../components/home/Solutions';
import Process from '../components/home/Process';
import ServicesGrid from '../components/ServicesGrid';
import ProjectCard from '../components/ProjectCard';
import { ClosingCta, Container, SectionHead } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { SITE_URL, useSeo } from '../lib/seo';

export default function Home() {
  const { settings: s, services, projects, posts, team } = useSiteContent();
  const featured = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3);
  const founders = team.filter((m) => m.is_founder);

  useSeo({
    path: '/',
    description: s.hero_subtitle,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: s.legal_name,
      alternateName: s.company_name,
      url: SITE_URL,
      email: s.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Kathmandu', addressCountry: 'NP' },
      sameAs: Object.values(s.socials ?? {}).filter(Boolean),
    },
  });

  return (
    <>
      <Hero s={s} />
      <Intro s={s} />

      <section className="bg-sage py-24 sm:py-32">
        <Container>
          <SectionHead title="Everything you need to move forward." intro="Three connected service lines, plus specialist services when you need just one thing done well." />
          <div className="mt-16"><ServicesGrid services={services} /></div>
        </Container>
      </section>

      <Solutions services={services} />

      {/* short founding story */}
      <section className="pb-24 sm:pb-32">
        <Container>
          <div className="grid overflow-hidden rounded-[32px] bg-white lg:grid-cols-12">
            <div className="p-8 sm:p-12 lg:col-span-7 lg:p-16">
              <p className="text-sm text-moss">Our story</p>
              <h2 className="display mt-4 text-[clamp(2rem,4vw,3.4rem)] font-bold">{s.story_title}</h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-forest/70">
                BlinkBuzz began as classmates who already worked well together. We kept building, took on real projects, and turned it into a company.
              </p>
              <Link to="/about" className="mt-8 inline-flex items-center gap-2 font-semibold underline decoration-forest/25 underline-offset-[6px] hover:decoration-citrus">Read our story</Link>
            </div>
            <div className="relative flex min-h-64 items-end bg-forest p-8 text-ivory sm:p-12 lg:col-span-5">
              <span className="absolute right-10 top-10 h-24 w-24 rounded-full bg-citrus" aria-hidden="true" />
              {founders.length > 0 ? (
                <ul className="relative flex -space-x-4">
                  {founders.slice(0, 5).map((m) => (
                    <li key={m.id} className="h-20 w-20 overflow-hidden rounded-full border-4 border-forest bg-sage">
                      {m.photo_url ? <img src={m.photo_url} alt={m.name} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-display text-xl font-bold text-forest/50">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="display relative text-4xl font-bold leading-none sm:text-5xl">Classroom<br /><span className="text-ivory/40">to</span> business room.</p>
              )}
            </div>
          </div>
        </Container>
      </section>

      {featured.length > 0 && (
        <section className="bg-forest pb-8 pt-24 text-ivory sm:pt-32">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display max-w-[14ch] text-[clamp(2.2rem,5vw,4.2rem)] font-bold">Some things we've brought to life.</h2>
              <Link to="/portfolio" className="font-semibold text-citrus underline decoration-citrus/30 underline-offset-[6px] hover:decoration-citrus">All work</Link>
            </div>
            <div className="mt-14 grid gap-10 md:grid-cols-2">
              {featured.map((p, i) => (
                <div key={p.id} className={i === 0 ? 'md:col-span-2' : ''}>
                  <ProjectCard p={p} services={services} large={i === 0} dark />
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      <Process />

      {posts.length > 0 && (
        <section className="py-24 sm:py-32">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="display text-[clamp(2.2rem,5vw,4rem)] font-bold">Insights</h2>
              <Link to="/insights" className="font-semibold underline decoration-forest/25 underline-offset-[6px] hover:decoration-citrus">All articles</Link>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {posts.slice(0, 3).map((p) => (
                <Link key={p.id} to={`/insights/${p.slug}`} className="group">
                  <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-sage">
                    {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                  </div>
                  <p className="mt-4 text-sm text-moss">{p.category}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold tracking-tight group-hover:underline">{p.title}</h3>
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
