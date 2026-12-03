import ContactForm from '../components/ContactForm';
import { Container, Markdown, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

export default function Careers() {
  const { settings: s } = useSiteContent();
  useSeo({ path: '/careers', title: 'Careers and collaboration', description: `Work with ${s.legal_name}: open roles, internships and partnerships for students, graduates, freelancers and agencies.` });
  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Careers' }]} title="Build with us." intro={s.careers_open ? 'We have open roles. See below, or tell us about yourself.' : "No open roles right now, but we're always glad to meet students, graduates, freelancers and partner agencies."} />
      <section className="pb-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">{s.careers_body ? <Markdown source={s.careers_body} /> : <p className="text-lg text-forest/75">Send us a note about what you do and what you'd like to work on. We keep every message and get in touch when a project fits.</p>}</div>
          <div className="lg:col-span-6 lg:col-start-7"><ContactForm email={s.email} kind="careers" /></div>
        </Container>
      </section>
    </>
  );
}
