import ContactForm from '../ContactForm';
import Logo from '../Logo';
import { slug } from './Header';
import type { Project, Service, Settings } from '../../lib/types';

export default function Contact({ s, services, projects }: { s: Settings; services: Service[]; projects: Project[] }) {
  const socials = Object.entries(s.socials ?? {}).filter(([, v]) => v);
  return (
    <>
      <section id="contact" className="scroll-mt-16 bg-forest pb-24 pt-24 text-ivory sm:pb-32 sm:pt-32">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-[clamp(2.6rem,6vw,5rem)] font-bold">Let's make something meaningful.</h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ivory/70">
              Tell us what you're planning. We reply within two working days, usually with a few questions and a rough plan.
            </p>
            <dl className="mt-12 space-y-5">
              <div>
                <dt className="text-sm text-ivory/45">Email</dt>
                <dd><a href={`mailto:${s.email}`} className="font-display text-xl font-semibold hover:text-citrus">{s.email}</a></dd>
              </div>
              {s.phone && (
                <div>
                  <dt className="text-sm text-ivory/45">Phone</dt>
                  <dd><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="font-display text-xl font-semibold hover:text-citrus">{s.phone}</a></dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-ivory/45">Based in</dt>
                <dd className="font-display text-xl font-semibold">{s.address}, working worldwide</dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ContactForm email={s.email} services={services.map((x) => x.title)} />
          </div>
        </div>
      </section>

      <footer className="bg-forest-deep pb-10 pt-16 text-ivory/60">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <Logo />
              <p className="mt-5 max-w-xs text-sm leading-relaxed">A creative digital agency for individuals, startups and businesses.</p>
            </div>
            <nav className="md:col-span-4" aria-label="Services">
              <p className="text-sm font-semibold text-ivory">Services</p>
              <ul className="mt-4 space-y-2 text-sm">
                {services.map((x) => <li key={x.id}><a href={`#${slug(x.title)}`} className="hover:text-ivory">{x.title}</a></li>)}
              </ul>
            </nav>
            <div className="md:col-span-2">
              <p className="text-sm font-semibold text-ivory">Projects</p>
              <ul className="mt-4 space-y-2 text-sm">
                {projects.filter((p) => p.url).map((p) => <li key={p.id}><a href={p.url!} className="hover:text-ivory">{p.name}</a></li>)}
              </ul>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-semibold text-ivory">Contact</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li><a href={`mailto:${s.email}`} className="hover:text-ivory">{s.email}</a></li>
                {socials.map(([k, v]) => <li key={k}><a href={v} className="capitalize hover:text-ivory">{k}</a></li>)}
              </ul>
            </div>
          </div>
          <div className="mt-14 flex flex-col gap-2 border-t border-ivory/10 pt-6 text-xs sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} {s.legal_name}. {s.address}.</p>
            <a href="#top" className="hover:text-ivory">Back to top</a>
          </div>
        </div>
      </footer>
    </>
  );
}
