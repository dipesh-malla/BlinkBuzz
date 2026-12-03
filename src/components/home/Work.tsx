import type { Project } from '../../lib/types';

const statusLabel: Record<Project['status'], string> = { live: 'Live', upcoming: 'Upcoming', past: 'Completed' };
const host = (u: string) => { try { return new URL(u).host; } catch { return u; } };

function Preview({ p }: { p: Project }) {
  if (p.image_url) return <img src={p.image_url} alt={`${p.name} preview`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />;
  // No screenshot uploaded yet: a typographic cover rather than a fake mockup
  const word = p.name.split('·')[0].trim();
  return (
    <div className="relative flex h-full w-full items-end overflow-hidden bg-forest-2 p-8">
      <svg className="absolute inset-0 h-full w-full opacity-[.08]" aria-hidden="true">
        <defs><pattern id={`g-${p.id}`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#F5F3EC" /></pattern></defs>
        <rect width="100%" height="100%" fill={`url(#g-${p.id})`} />
      </svg>
      <span className="absolute -right-4 -top-10 h-56 w-56 rounded-full bg-citrus/90 blur-[2px] transition-transform duration-700 group-hover:scale-110" aria-hidden="true" />
      <span className="display relative text-[clamp(3.5rem,8.5vw,7.5rem)] font-bold leading-none text-ivory">{word}</span>
    </div>
  );
}

export default function Work({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;
  const sorted = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <section id="work" className="scroll-mt-20 bg-forest pt-24 text-ivory sm:pt-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <h2 className="display max-w-[14ch] text-[clamp(2.4rem,5.4vw,4.4rem)] font-bold">Some things we've brought to life.</h2>

        <div className="mt-16 space-y-6">
          {sorted.map((p, i) => (
            <article key={p.id} className={`group grid overflow-hidden rounded-[28px] bg-forest-deep lg:grid-cols-12 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <div className="aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[440px]"><Preview p={p} /></div>
              <div className="flex flex-col p-8 sm:p-10 lg:col-span-5">
                <p className="flex items-center gap-2 text-sm text-ivory/60">
                  <span className={`h-2 w-2 rounded-full ${p.status === 'past' ? 'bg-ivory/40' : 'bg-citrus'}`} />
                  {statusLabel[p.status]}
                </p>
                <h3 className="display mt-6 text-4xl font-bold">{p.name}</h3>
                {p.tagline && <p className="mt-2 text-ivory/60">{p.tagline}</p>}
                <p className="mt-6 leading-relaxed text-ivory/80">{p.summary}</p>
                {p.url && (
                  <a href={p.url} className="mt-auto inline-flex w-fit items-center gap-2 pt-10 font-semibold text-citrus underline decoration-citrus/30 underline-offset-[6px] hover:decoration-citrus">
                    Visit {host(p.url)}
                  </a>
                )}
              </div>
            </article>
          ))}
          {sorted.length < 3 && (
            <a href="#contact" data-subject="New project" className="group flex flex-col justify-between gap-6 rounded-[28px] border border-dashed border-ivory/20 p-8 transition hover:border-citrus sm:flex-row sm:items-center sm:p-10">
              <p className="display text-2xl font-semibold sm:text-3xl">Your project could be the next one here.</p>
              <span className="shrink-0 rounded-full bg-ivory px-6 py-3 font-semibold text-forest transition group-hover:bg-citrus">Start a project</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
