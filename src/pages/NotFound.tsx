import { Link } from 'react-router-dom';
import { Container, QuoteButton } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';
import { pillars, servicePath } from '../lib/services';

/** Helpful 404 (FR-21): where to go next instead of a dead end. */
export default function NotFound() {
  const { services } = useSiteContent();
  useSeo({ path: '/404', title: 'Page not found', noindex: true });
  return (
    <section className="flex min-h-[80vh] items-center pb-20 pt-36">
      <Container>
        <p className="font-display text-sm font-semibold text-citrus-dark">404</p>
        <h1 className="display mt-4 max-w-[14ch] text-[clamp(2.6rem,6vw,5rem)] font-bold">This page doesn't exist.</h1>
        <p className="mt-6 max-w-lg text-lg text-forest/70">The link may be old or mistyped. Here's where most people are headed:</p>
        <ul className="mt-8 flex flex-wrap gap-2">
          <li><Link to="/" className="inline-block rounded-full bg-white px-5 py-2.5 font-medium hover:bg-sage">Home</Link></li>
          {pillars(services).map((s) => (
            <li key={s.slug}><Link to={servicePath(s)} className="inline-block rounded-full bg-white px-5 py-2.5 font-medium hover:bg-sage">{s.title}</Link></li>
          ))}
          <li><Link to="/work" className="inline-block rounded-full bg-white px-5 py-2.5 font-medium hover:bg-sage">Our work</Link></li>
          <li><Link to="/contact" className="inline-block rounded-full bg-white px-5 py-2.5 font-medium hover:bg-sage">Contact</Link></li>
        </ul>
        <div className="mt-10"><QuoteButton /></div>
      </Container>
    </section>
  );
}
