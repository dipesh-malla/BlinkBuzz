import ServicesGrid from '../components/ServicesGrid';
import OneTeam from '../components/home/OneTeam';
import { ClosingCta, Container, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

export default function Services() {
  const { services } = useSiteContent();
  useSeo({ path: '/services', title: 'Services', description: 'Research and development, product development and product design, plus web, app, brand and UI/UX services from BlinkBuzz, Kathmandu.' });
  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Services' }]} title="One connected offer." intro="Research tells you what to build. Product development builds it. Product design shapes how people use it. Start with the one you need, or let one team take you through all three." />
      <section className="pb-24">
        <Container><ServicesGrid services={services} /></Container>
      </section>
      <section className="bg-white py-24 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="display text-[clamp(2rem,4.4vw,3.6rem)] font-bold">Why the three lines belong together.</h2>
            <ol className="mt-8 space-y-6">
              {[
                ['Research', 'A feasibility study or market research tells you what is worth building and for whom.'],
                ['Development', 'Those findings become the requirements, so the build starts from evidence.'],
                ['Design', 'User insight from the research shapes the screens, and testing feeds back into both.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span className="font-display text-sm font-semibold text-citrus-dark">{i + 1}</span>
                  <span><span className="block font-display text-xl font-semibold">{t}</span><span className="mt-1 block text-forest/70">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-6 lg:col-start-7"><OneTeam /></div>
        </Container>
      </section>
      <ClosingCta />
    </>
  );
}
