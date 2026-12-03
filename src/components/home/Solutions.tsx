import { useState } from 'react';
import { audiences } from '../../content/home';
import { slug } from './Header';
import type { Service } from '../../lib/types';

export default function Solutions({ services }: { services: Service[] }) {
  const [active, setActive] = useState(audiences[1].key);
  const a = audiences.find((x) => x.key === active)!;
  const known = new Set(services.map((s) => s.title));

  return (
    <section id="solutions" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <h2 className="display max-w-[16ch] text-[clamp(2.4rem,5.4vw,4.4rem)] font-bold">Built around your ambition.</h2>
        <p className="mt-6 max-w-xl text-lg text-forest/70">Choose who you are and we'll show where we'd start.</p>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div role="tablist" aria-label="Who you are" className="flex gap-2 overflow-x-auto pb-2 lg:col-span-5 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
            {audiences.map((x) => {
              const on = x.key === active;
              return (
                <button
                  key={x.key}
                  role="tab"
                  aria-selected={on}
                  aria-controls="solution-panel"
                  onClick={() => setActive(x.key)}
                  className={`group shrink-0 rounded-full px-5 py-2.5 text-left transition lg:flex lg:items-baseline lg:justify-between lg:rounded-none lg:border-b lg:border-forest/10 lg:px-0 lg:py-6 ${on ? 'bg-forest text-ivory lg:bg-transparent lg:text-forest' : 'bg-white text-forest/70 lg:bg-transparent lg:text-forest/35 lg:hover:text-forest/70'}`}
                >
                  <span className="font-display text-base font-semibold lg:text-[2.6rem] lg:font-bold lg:tracking-tight">{x.name}</span>
                  <span className={`hidden h-3 w-3 rounded-full transition lg:block ${on ? 'bg-citrus' : 'bg-transparent'}`} />
                </button>
              );
            })}
          </div>

          <div id="solution-panel" role="tabpanel" key={a.key} className="rise flex flex-col rounded-[28px] bg-forest p-8 text-ivory sm:p-12 lg:col-span-7" style={{ animationDuration: '.5s' }}>
            <p className="display text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold leading-tight">{a.line}</p>
            <p className="mt-5 max-w-lg leading-relaxed text-ivory/70">{a.detail}</p>
            <p className="mt-10 text-sm text-ivory/50">Where we'd usually start</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {a.services.filter((t) => known.size === 0 || known.has(t)).map((t) => (
                <li key={t}>
                  <a href={`#${slug(t)}`} className="inline-block rounded-full border border-ivory/15 px-4 py-2 text-sm transition hover:border-citrus hover:text-citrus">{t}</a>
                </li>
              ))}
            </ul>
            <a href="#contact" data-subject={`Project enquiry (${a.name})`} className="mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-citrus px-6 py-3 font-semibold text-forest transition hover:bg-citrus-dark sm:mt-auto sm:translate-y-0">
              Talk to us about your project
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
