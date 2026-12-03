import { Link } from 'react-router-dom';
import Icon from './Icon';
import { Arrow } from './ui';
import type { Service } from '../lib/types';

/** Three core lines as large cards, the four specialist services as a lighter row. Every card links to its page. */
export default function ServicesGrid({ services }: { services: Service[] }) {
  const core = services.filter((s) => s.grp === 'core');
  const spec = services.filter((s) => s.grp === 'specialist');
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        {core.map((s, i) => {
          const dark = i === 0;
          return (
            <Link
              key={s.slug}
              to={`/services/${s.slug}`}
              className={`group flex h-full flex-col rounded-[28px] p-8 transition hover:-translate-y-1 sm:p-9 ${dark ? 'bg-forest text-ivory' : 'bg-white text-forest hover:shadow-[0_24px_50px_-30px_rgba(20,37,29,.5)]'}`}
            >
              <div className="flex items-start justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? 'bg-ivory/10 text-citrus' : 'bg-sage text-forest'}`}>
                  <Icon name={s.icon} />
                </span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-full border transition group-hover:border-citrus group-hover:bg-citrus group-hover:text-forest ${dark ? 'border-ivory/20' : 'border-forest/15'}`}>
                  <Arrow className="h-4 w-4 transition-transform group-hover:rotate-45" />
                </span>
              </div>
              <h3 className="display mt-10 text-[clamp(1.7rem,2.4vw,2.25rem)] font-bold">{s.title}</h3>
              <p className={`mt-3 leading-relaxed ${dark ? 'text-ivory/70' : 'text-forest/70'}`}>{s.summary}</p>
              {s.items.length > 0 && (
                <ul className="mt-auto flex flex-wrap gap-2 pt-8 text-[13px]">
                  {s.items.slice(0, 6).map((it) => (
                    <li key={it} className={`rounded-full px-3 py-1.5 ${dark ? 'bg-ivory/[.08] text-ivory/80' : 'bg-sage text-forest/80'}`}>{it}</li>
                  ))}
                </ul>
              )}
            </Link>
          );
        })}
      </div>
      {spec.length > 0 && (
        <div className="mt-4 rounded-[28px] bg-ivory p-3 ring-1 ring-forest/5">
          <p className="px-4 pb-1 pt-3 text-sm text-moss">Specialist services</p>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
            {spec.map((s) => (
              <Link key={s.slug} to={`/services/${s.slug}`} className="group flex items-start gap-3 rounded-2xl p-4 transition hover:bg-white">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage text-forest transition group-hover:bg-forest group-hover:text-ivory"><Icon name={s.icon} className="h-4 w-4" /></span>
                <span>
                  <span className="flex items-center gap-1.5 font-display text-[17px] font-semibold leading-tight">{s.title}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-moss">{s.summary}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
