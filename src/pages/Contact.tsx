import { Link } from 'react-router-dom';
import ContactForm from '../components/ContactForm';
import { Container, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

export default function Contact() {
  const { settings: s, services } = useSiteContent();
  const socials = Object.entries(s.socials ?? {}).filter(([, v]) => v);
  useSeo({ path: '/contact', title: 'Contact', description: `Get in touch with ${s.legal_name}: email, phone and a contact form. We reply within two working days.` });

  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Contact' }]} title="Let's talk." intro="Questions, ideas, partnerships. Send a note and we reply within two working days. Planning a project? The quote form gets you a proposal faster." />
      <section className="pb-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-[28px] bg-forest p-8 text-ivory">
              <p className="font-display text-2xl font-semibold">Have a project in mind?</p>
              <p className="mt-2 text-ivory/70">Tell us the service, budget and timeline, and we'll come back with a plan.</p>
              <Link to="/quote" className="mt-6 inline-block rounded-full bg-citrus px-6 py-3 font-semibold text-forest hover:bg-citrus-dark">Request a quote</Link>
            </div>
            <dl className="space-y-5 px-2">
              <div><dt className="text-sm text-moss">Email</dt><dd><a href={`mailto:${s.email}`} className="font-display text-xl font-semibold hover:text-citrus-dark">{s.email}</a></dd></div>
              {s.phone && <div><dt className="text-sm text-moss">Phone</dt><dd><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="font-display text-xl font-semibold hover:text-citrus-dark">{s.phone}</a></dd></div>}
              <div><dt className="text-sm text-moss">Address</dt><dd className="font-display text-xl font-semibold">{s.address}</dd></div>
              {s.scheduling_url && <div><dt className="text-sm text-moss">Prefer a call?</dt><dd><a href={s.scheduling_url} target="_blank" rel="noopener noreferrer" className="font-display text-xl font-semibold underline decoration-forest/20 underline-offset-4 hover:decoration-citrus">Book a 20-minute intro call</a></dd></div>}
              {socials.length > 0 && <div><dt className="text-sm text-moss">Follow</dt><dd className="mt-1 flex flex-wrap gap-2">{socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-4 py-1.5 text-sm font-medium capitalize hover:bg-sage">{k}</a>)}</dd></div>}
            </dl>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><ContactForm email={s.email} subjects={services.map((x) => x.title)} /></div>
        </Container>
      </section>
    </>
  );
}
