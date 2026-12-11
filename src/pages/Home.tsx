import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, type HomeSection } from '../lib/home';
import { SITE_URL, useSeo } from '../lib/seo';
import { Gradients } from '../components/sections/shared';
import Hero from '../components/sections/Hero';
import Services from '../components/sections/Services';
import Events from '../components/sections/Events';
import Ambition from '../components/sections/Ambition';
import Work from '../components/sections/Work';
import Rnd from '../components/sections/Rnd';
import Process from '../components/sections/Process';
import Testimonials from '../components/sections/Testimonials';
import Story from '../components/sections/Story';
import Insights from '../components/sections/Insights';
import Faq from '../components/sections/Faq';
import Contact from '../components/sections/Contact';

/** The home page is a list of sections; order, visibility and text come from Admin → Home page sections. */
export default function Home() {
  const site = useSiteContent();
  const { settings: s, sections } = site;

  useSeo({
    path: '/',
    description: s.hero_subtitle,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: s.legal_name,
        alternateName: s.company_name,
        description: s.footer_tagline,
        url: SITE_URL,
        logo: `${SITE_URL}/icon-512.png`,
        image: `${SITE_URL}/og/default.jpg`,
        email: s.email,
        ...(s.phone ? { telephone: s.phone } : {}),
        address: { '@type': 'PostalAddress', addressLocality: 'Kathmandu', addressCountry: 'NP' },
        areaServed: ['Nepal', 'Worldwide'],
        knowsAbout: site.services.map((x) => x.title),
        sameAs: Object.values(s.socials ?? {}).filter(Boolean),
      },
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: s.legal_name, alternateName: s.company_name, url: SITE_URL, publisher: { '@id': `${SITE_URL}/#organization` } },
    ],
  });

  const list = [...sections].filter((x) => x.visible && !x.removed_at).sort((a, b) => a.position - b.position);

  return (
    <div className="hp">
      <Gradients />
      {list.map((sec) => <Section key={sec.key} sec={sec} site={site} />)}
    </div>
  );
}

export function Section({ sec, site }: { sec: HomeSection; site: ReturnType<typeof useSiteContent> }) {
  const c = withDefaults<any>(sec);
  switch (sec.kind) {
    case 'hero': return <Hero c={c} />;
    case 'services': return <Services c={c} services={site.services} />;
    case 'events': return <Events c={c} events={site.events} />;
    case 'ambition': return <Ambition c={c} services={site.services} />;
    case 'work': return <Work c={c} projects={site.projects} services={site.services} />;
    case 'rnd': return <Rnd c={c} />;
    case 'process': return <Process c={c} />;
    case 'testimonials': return <Testimonials c={c} items={site.testimonials} projects={site.projects} />;
    case 'story': return <Story c={c} />;
    case 'insights': return <Insights c={c} posts={site.posts} />;
    case 'faq': return <Faq c={c} faqs={site.faqs} services={site.services} />;
    case 'contact': return <Contact c={c} services={site.services} settings={site.settings} />;
    default: return null;
  }
}
