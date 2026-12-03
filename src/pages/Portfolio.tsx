import { useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import { ClosingCta, Container, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

export default function Portfolio() {
  const { projects, services } = useSiteContent();
  const [params, setParams] = useSearchParams();
  const filter = params.get('service') ?? '';
  const used = services.filter((s) => projects.some((p) => p.service_slugs.includes(s.slug)));
  const list = filter ? projects.filter((p) => p.service_slugs.includes(filter)) : projects;
  useSeo({ path: '/portfolio', title: 'Work', description: 'Case studies and sample projects from BlinkBuzz: research, product development and design.' });

  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Work' }]} title="Work we've brought to life." intro="Each case study shows the problem, what we did and the result. Projects marked “Sample project” show how we work where client work can't be named yet." />
      <section className="pb-24">
        <Container>
          {used.length > 1 && (
            <div role="group" aria-label="Filter by service" className="-mx-5 mb-12 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
              <button aria-pressed={!filter} onClick={() => setParams({})} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${!filter ? 'bg-forest text-ivory' : 'bg-white hover:bg-sage'}`}>All work</button>
              {used.map((s) => (
                <button key={s.slug} aria-pressed={filter === s.slug} onClick={() => setParams({ service: s.slug })} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition ${filter === s.slug ? 'bg-forest text-ivory' : 'bg-white hover:bg-sage'}`}>{s.title}</button>
              ))}
            </div>
          )}
          {list.length ? (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {list.map((p) => <ProjectCard key={p.id} p={p} services={services} />)}
            </div>
          ) : (
            <p className="rounded-3xl bg-white p-10 text-center text-moss">No projects in this service line yet.</p>
          )}
        </Container>
      </section>
      <ClosingCta title="Your project could be the next one here." />
    </>
  );
}
