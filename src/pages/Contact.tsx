import '../styles/home.css';
import { PageHero } from '../components/ui';
import { Gradients } from '../components/sections/shared';
import ContactSection from '../components/sections/Contact';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections } from '../lib/home';
import { useSeo } from '../lib/seo';

export default function Contact() {
  const { settings: s, services, sections } = useSiteContent();
  useSeo({ path: '/contact', title: 'Contact Us', description: `Contact ${s.legal_name} in Kathmandu about a website, app, software or brand project. Email, phone or the contact form; we reply within two working days.` });
  // same text as the home page contact section, so it's edited in one place
  const sec = sections.find((x) => x.kind === 'contact') ?? fallbackSections.find((x) => x.kind === 'contact')!;
  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Contact' }]} title="Let's talk." intro="Questions, ideas, partnerships. Send a note and a real person replies within two working days." />
      <div className="hp" style={{ marginTop: -110 }}>
        <Gradients />
        <ContactSection c={withDefaults<any>(sec)} services={services} settings={s} />
      </div>
    </>
  );
}
