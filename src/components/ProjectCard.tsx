import { Link } from 'react-router-dom';
import type { Project, Service } from '../lib/types';

/** Case study card: cover, sample label, title, line, the service lines it used. */
export default function ProjectCard({ p, services, large = false, dark = false }: { p: Project; services: Service[]; large?: boolean; dark?: boolean }) {
  const names = p.service_slugs.map((s) => services.find((x) => x.slug === s)?.title).filter(Boolean) as string[];
  const word = p.name.split('·')[0].trim();
  return (
    <Link to={`/portfolio/${p.slug}`} className="group block">
      <div className={`relative overflow-hidden rounded-[24px] ${large ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[4/3]'} ${dark ? 'bg-forest-2' : 'bg-forest'}`}>
        {p.image_url ? (
          <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <div className="absolute inset-0 flex items-end p-6 sm:p-8">
            <span className="absolute -right-10 -top-12 h-48 w-48 rounded-full bg-citrus/90 transition-transform duration-700 group-hover:scale-110" aria-hidden="true" />
            <span className={`display relative font-bold leading-none text-ivory ${large ? 'text-[clamp(3rem,7vw,6rem)]' : 'text-[clamp(2.2rem,4vw,3.4rem)]'}`}>{word}</span>
          </div>
        )}
        {p.is_sample && <span className="absolute left-4 top-4 rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-forest">Sample project</span>}
      </div>
      <div className="mt-5">
        <h3 className={`font-display font-semibold tracking-tight ${large ? 'text-2xl sm:text-3xl' : 'text-xl'} ${dark ? 'text-ivory' : ''}`}>{p.name}</h3>
        <p className={`mt-1.5 ${dark ? 'text-ivory/65' : 'text-forest/65'}`}>{p.tagline || p.summary}</p>
        {names.length > 0 && <p className={`mt-3 text-sm ${dark ? 'text-ivory/45' : 'text-moss'}`}>{names.join(', ')}</p>}
      </div>
    </Link>
  );
}
