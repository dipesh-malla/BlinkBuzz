import Nav from '../components/Nav';
import Logo from '../components/Logo';
import SectionLabel from '../components/SectionLabel';
import Highlight from '../components/Highlight';
import Icon from '../components/Icon';
import ContactForm from '../components/ContactForm';
import { useSiteContent } from '../lib/content';
import type { Project } from '../lib/types';

const statusLabel: Record<Project['status'], string> = { live: 'Live', upcoming: 'Upcoming', past: 'Past' };

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export default function Home() {
  const { settings: s, services, projects, team } = useSiteContent();
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const others = projects.filter((p) => p !== featured);
  const socials = Object.entries(s.socials ?? {}).filter(([, v]) => v);

  return (
    <div id="top">
      <Nav showTeam={team.length > 0} />

      {/* HERO — deep forest */}
      <section className="relative overflow-hidden bg-night pt-36 pb-24 text-ivory sm:pt-44 sm:pb-32">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#f4f2e9_1px,transparent_1px),linear-gradient(90deg,#f4f2e9_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_70%_30%,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-[34rem] w-[34rem] rounded-full bg-forest blur-3xl opacity-70" />
        {s.hero_image_url && (
          <img src={s.hero_image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        )}
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <SectionLabel tone="dark">{s.hero_kicker}</SectionLabel>
          <h1 className="reveal max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
            <Highlight text={s.hero_title} word={s.hero_highlight} />
          </h1>
          {s.hero_subtitle && <p className="reveal mt-7 max-w-2xl text-lg leading-relaxed text-ivory/75 [animation-delay:120ms] sm:text-xl">{s.hero_subtitle}</p>}
          <div className="reveal mt-10 flex flex-wrap gap-3 [animation-delay:220ms]">
            {featured?.url && (
              <a href={featured.url} className="inline-flex items-center gap-2 rounded-full bg-citrus px-6 py-3.5 font-semibold text-night transition hover:bg-citrus-dark">
                See {featured.name.split('·')[0].trim()} <Icon name="arrow" className="h-4 w-4" />
              </a>
            )}
            <a href="#contact" className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-6 py-3.5 font-semibold text-ivory transition hover:border-ivory/60">
              Work with us
            </a>
          </div>
          {s.stats.length > 0 && (
            <dl className="mt-20 grid gap-8 border-t border-ivory/10 pt-10 sm:grid-cols-3">
              {s.stats.map((st) => (
                <div key={st.label}>
                  <dt className="sr-only">{st.label}</dt>
                  <dd className="font-display text-4xl font-bold text-ivory">{st.value}</dd>
                  <dd className="mt-1 text-sm text-ivory/60">{st.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* ABOUT — ivory */}
      <section id="about" className="bg-ivory py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <SectionLabel>About</SectionLabel>
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{s.about_title}</h2>
            <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-night/80">{s.about_body}</p>
            <p className="mt-6 text-sm text-moss">Registered as {s.legal_name} · {s.address}</p>
          </div>
          {s.mission && (
            <figure className="rounded-3xl bg-forest p-9 text-ivory sm:p-12">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-sage/70">Our mission</p>
              <blockquote className="mt-5 font-display text-2xl font-semibold leading-snug sm:text-3xl">
                <span className="text-citrus">“</span>{s.mission}<span className="text-citrus">”</span>
              </blockquote>
            </figure>
          )}
        </div>
      </section>

      {/* SERVICES — sage */}
      {services.length > 0 && (
        <section id="services" className="bg-sage py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionLabel>What we do</SectionLabel>
            <h2 className="max-w-2xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Work that gets people <span className="thread">building</span>.
            </h2>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((sv) => (
                <article key={sv.id} className="group rounded-3xl bg-ivory p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-forest/10">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-ivory transition group-hover:bg-citrus group-hover:text-night">
                    <Icon name={sv.icon} />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-semibold">{sv.title}</h3>
                  <p className="mt-3 leading-relaxed text-moss">{sv.summary}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROJECTS — deep forest */}
      {projects.length > 0 && (
        <section id="projects" className="bg-night py-24 text-ivory sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionLabel tone="dark">Projects</SectionLabel>
            <h2 className="max-w-2xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              What we're <span className="thread">running</span>.
            </h2>

            {featured && (
              <article className="mt-14 grid overflow-hidden rounded-[2rem] bg-forest lg:grid-cols-2">
                <div className="relative min-h-64 bg-forest-2">
                  {featured.image_url ? (
                    <img src={featured.image_url} alt={featured.name} className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-display text-[7rem] font-bold leading-none tracking-tighter text-ivory/10 sm:text-[9rem]">
                        {featured.name.split('·')[0].trim()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-8 sm:p-12">
                  <span className="inline-flex items-center gap-2 rounded-full bg-night/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sage">
                    <span className="h-1.5 w-1.5 rounded-full bg-citrus" /> {statusLabel[featured.status]}
                  </span>
                  <h3 className="mt-5 font-display text-3xl font-bold sm:text-4xl">{featured.name}</h3>
                  {featured.tagline && <p className="mt-2 text-sage/80">{featured.tagline}</p>}
                  <p className="mt-6 leading-relaxed text-ivory/80">{featured.summary}</p>
                  {featured.url && (
                    <a href={featured.url} className="mt-8 inline-flex items-center gap-2 rounded-full bg-citrus px-6 py-3 font-semibold text-night transition hover:bg-citrus-dark">
                      Visit <span className="hidden sm:inline">{hostOf(featured.url)}</span><span className="sm:hidden">website</span> <Icon name="arrow" className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </article>
            )}

            {others.length > 0 && (
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {others.map((p) => (
                  <article key={p.id} className="rounded-3xl bg-forest p-8">
                    {p.image_url && <img src={p.image_url} alt={p.name} className="mb-6 aspect-video w-full rounded-2xl object-cover" />}
                    <span className="text-xs font-semibold uppercase tracking-wider text-sage/80">{statusLabel[p.status]}</span>
                    <h3 className="mt-2 font-display text-2xl font-semibold">{p.name}</h3>
                    <p className="mt-3 leading-relaxed text-ivory/75">{p.summary}</p>
                    {p.url && (
                      <a href={p.url} className="mt-5 inline-flex items-center gap-2 font-semibold text-citrus hover:underline">
                        {hostOf(p.url)} <Icon name="arrow" className="h-4 w-4" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TEAM — ivory */}
      {team.length > 0 && (
        <section id="team" className="bg-ivory py-24 sm:py-32">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionLabel>Team</SectionLabel>
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              The people <span className="thread">behind</span> it.
            </h2>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((m) => (
                <article key={m.id}>
                  <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-sage">
                    {m.photo_url ? (
                      <img src={m.photo_url} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-5xl font-bold text-forest/30">
                        {m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{m.name}</h3>
                  <p className="text-sm text-moss">{m.role}</p>
                  {m.bio && <p className="mt-2 text-sm leading-relaxed text-night/75">{m.bio}</p>}
                  {m.linkedin_url && <a href={m.linkedin_url} className="mt-2 inline-block text-sm font-semibold text-citrus-dark hover:underline">LinkedIn</a>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT — forest */}
      <section id="contact" className="bg-forest py-24 text-ivory sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionLabel tone="dark">Contact</SectionLabel>
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Let's <span className="thread">talk</span>.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ivory/75">
              Sponsoring an edition, partnering on a project, or bringing BlinkBuzz to your school — send us a note.
            </p>
            <ul className="mt-10 space-y-4 text-ivory/85">
              <li className="flex items-center gap-3"><Icon name="mail" className="h-5 w-5 text-sage" /><a href={`mailto:${s.email}`} className="hover:text-citrus">{s.email}</a></li>
              {s.phone && <li className="flex items-center gap-3"><Icon name="phone" className="h-5 w-5 text-sage" /><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hover:text-citrus">{s.phone}</a></li>}
              <li className="flex items-center gap-3"><Icon name="pin" className="h-5 w-5 text-sage" />{s.address}</li>
            </ul>
          </div>
          <ContactForm email={s.email} />
        </div>
      </section>

      {/* FOOTER — deep forest */}
      <footer className="bg-night py-12 text-ivory/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {projects.filter((p) => p.url).map((p) => (
              <a key={p.id} href={p.url!} className="hover:text-ivory">{p.name}</a>
            ))}
            {socials.map(([k, v]) => (
              <a key={k} href={v} className="capitalize hover:text-ivory">{k}</a>
            ))}
          </div>
          <p className="text-sm">© {new Date().getFullYear()} {s.legal_name}</p>
        </div>
      </footer>
    </div>
  );
}
