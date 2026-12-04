import { Link, useSearchParams } from 'react-router-dom';
import { ClosingCta, Container, PageHero } from '../components/ui';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';

const CATS = ['Research', 'Business intelligence', 'Product building', 'Design'] as const;
export const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default function Insights() {
  const { posts } = useSiteContent();
  const [params, setParams] = useSearchParams();
  const cat = params.get('category') ?? '';
  const list = cat ? posts.filter((p) => p.category === cat) : posts;
  const [lead, ...rest] = list;
  useSeo({ path: '/insights', title: 'Insights', description: 'Articles on research, business intelligence, product building and design from the Blink Buzz Creation team.' });

  return (
    <>
      <PageHero crumbs={[{ to: '/', label: 'Home' }, { label: 'Insights' }]} title="Insights" intro="Notes on research, business intelligence, building products and design, from the people doing the work." />
      <section className="pb-24">
        <Container>
          <div role="group" aria-label="Filter by category" className="-mx-5 mb-12 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            <button aria-pressed={!cat} onClick={() => setParams({})} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium ${!cat ? 'bg-forest text-ivory' : 'bg-white hover:bg-sage'}`}>All</button>
            {CATS.map((c) => (
              <button key={c} aria-pressed={cat === c} onClick={() => setParams({ category: c })} className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium ${cat === c ? 'bg-forest text-ivory' : 'bg-white hover:bg-sage'}`}>{c}</button>
            ))}
          </div>
          {!lead ? (
            <p className="rounded-3xl bg-white p-10 text-center text-moss">No articles here yet. Subscribe in the footer to hear when the first one is out.</p>
          ) : (
            <>
              <Link to={`/insights/${lead.slug}`} className="group grid overflow-hidden rounded-[28px] bg-white lg:grid-cols-2">
                <div className="aspect-[16/10] bg-sage lg:aspect-auto">{lead.cover_url && <img src={lead.cover_url} alt="" className="h-full w-full object-cover" />}</div>
                <div className="flex flex-col p-8 sm:p-12">
                  <p className="text-sm text-moss">{lead.category} · {fmtDate(lead.published_at)}</p>
                  <h2 className="display mt-4 text-[clamp(1.8rem,3.4vw,2.8rem)] font-bold group-hover:underline">{lead.title}</h2>
                  <p className="mt-4 leading-relaxed text-forest/70">{lead.excerpt}</p>
                  {lead.author && <p className="mt-auto pt-8 text-sm font-medium">{lead.author}</p>}
                </div>
              </Link>
              <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
                {rest.map((p) => (
                  <Link key={p.id} to={`/insights/${p.slug}`} className="group">
                    <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-sage">{p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}</div>
                    <p className="mt-4 text-sm text-moss">{p.category} · {fmtDate(p.published_at)}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold tracking-tight group-hover:underline">{p.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-forest/70">{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </Container>
      </section>
      <ClosingCta />
    </>
  );
}
