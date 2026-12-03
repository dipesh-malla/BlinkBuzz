import { Container, Markdown, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

/** Privacy policy and terms (FR-22), both edited in the admin. */
export default function Legal({ which }: { which: 'privacy' | 'terms' }) {
  const { settings: s } = useSiteContent();
  const title = which === 'privacy' ? 'Privacy policy' : 'Terms of use';
  const body = which === 'privacy' ? s.privacy_body : s.terms_body;
  useSeo({ path: `/${which}`, title, description: `${title} for the ${s.legal_name} website.` });
  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: title }]} title={title} />
      <Container className="max-w-[760px] pb-28">
        {body ? <Markdown source={body} /> : <p className="text-moss">This page is being prepared. Questions? Email {s.email}.</p>}
      </Container>
    </>
  );
}
