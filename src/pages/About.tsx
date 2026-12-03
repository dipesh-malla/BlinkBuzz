import { Link } from 'react-router-dom';
import { ClosingCta, Container, Markdown, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { whyPoints } from '../content/home';
import { useSeo } from '../lib/seo';
import type { TeamMember } from '../lib/types';

function Person({ m, large = false }: { m: TeamMember; large?: boolean }) {
  return (
    <article>
      <div className={`overflow-hidden rounded-[24px] bg-sage ${large ? 'aspect-[4/5]' : 'aspect-square'}`}>
        {m.photo_url ? (
          <img src={m.photo_url} alt={`${m.name}, ${m.role}`} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-5xl font-bold text-forest/25">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
        )}
      </div>
      <h3 className={`mt-4 font-display font-semibold tracking-tight ${large ? 'text-2xl' : 'text-lg'}`}>{m.name}</h3>
      <p className="text-moss">{m.role}</p>
      {m.bio && <p className="mt-2 leading-relaxed text-forest/75">{m.bio}</p>}
      {m.linkedin_url && <a href={m.linkedin_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-semibold text-citrus-dark hover:underline">LinkedIn</a>}
    </article>
  );
}

export default function About() {
  const { settings: s, team } = useSiteContent();
  const founders = team.filter((m) => m.is_founder);
  const others = team.filter((m) => !m.is_founder);
  const values = s.values_list?.length ? s.values_list : whyPoints;
  useSeo({ path: '/about', title: 'About', description: `${s.legal_name} started as classmates who worked well together and grew into a research, product development and design company in Kathmandu.` });

  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'About' }]} title={s.story_title} intro="A company built by people who already worked well together before they had clients." />

      <section className="pb-24">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              {[
                ['Classroom', 'Classmates building projects together'],
                ['First work', 'Real projects, real deadlines'],
                ['Company', s.legal_name],
              ].map(([t, d], i) => (
                <div key={t} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className={`h-3 w-3 rounded-full ${i === 2 ? 'bg-citrus' : 'bg-forest'}`} />
                    {i < 2 && <span className="w-px flex-1 bg-forest/20" />}
                  </div>
                  <div className="pb-6">
                    <p className="font-display text-xl font-semibold">{t}</p>
                    <p className="text-sm text-moss">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            {s.story_body ? <Markdown source={s.story_body} className="text-lg" /> : <p className="text-lg text-moss">Our story is being written. Check back soon.</p>}
          </div>
        </Container>
      </section>

      {founders.length > 0 && (
        <section className="bg-white py-24 sm:py-28">
          <Container>
            <h2 className="display text-[clamp(2rem,4.4vw,3.6rem)] font-bold">The founders</h2>
            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">{founders.map((m) => <Person key={m.id} m={m} large />)}</div>
          </Container>
        </section>
      )}

      <section className="bg-forest py-24 text-ivory sm:py-28">
        <Container>
          <h2 className="display max-w-[14ch] text-[clamp(2rem,4.4vw,3.6rem)] font-bold">What we hold ourselves to</h2>
          <dl className="mt-14 grid gap-px overflow-hidden rounded-[24px] bg-ivory/10 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.name} className="bg-forest p-8 sm:p-10">
                <dt className="display text-2xl font-bold">{v.name}</dt>
                <dd className="mt-3 leading-relaxed text-ivory/70">{v.text}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {others.length > 0 && (
        <section className="py-24 sm:py-28">
          <Container>
            <h2 className="display text-[clamp(2rem,4.4vw,3.6rem)] font-bold">The team</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{others.map((m) => <Person key={m.id} m={m} />)}</div>
          </Container>
        </section>
      )}

      <section className={`${others.length ? 'pb-24' : 'py-24'}`}>
        <Container>
          <div className="flex flex-col justify-between gap-6 rounded-[28px] bg-sage p-8 sm:flex-row sm:items-center sm:p-12">
            <div>
              <h2 className="display text-3xl font-bold">Want to build with us?</h2>
              <p className="mt-2 text-forest/70">Students, graduates, freelancers and partner agencies are welcome.</p>
            </div>
            <Link to="/careers" className="shrink-0 rounded-full bg-forest px-6 py-3 font-semibold text-ivory">Careers and collaboration</Link>
          </div>
        </Container>
      </section>

      <ClosingCta />
    </>
  );
}
