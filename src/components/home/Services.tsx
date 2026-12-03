import { useState } from 'react';
import Icon from '../Icon';
import { slug } from './Header';
import type { Service } from '../../lib/types';

function Arrow() {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-current/20 transition group-hover:border-citrus group-hover:bg-citrus group-hover:text-forest">
      <svg viewBox="0 0 16 16" className="h-4 w-4 transition-transform group-hover:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 11 11 5M6 5h5v5" /></svg>
    </span>
  );
}

function Large({ s, n, dark }: { s: Service; n: number; dark: boolean }) {
  return (
    <article id={slug(s.title)} className={`group flex h-full scroll-mt-28 flex-col rounded-[28px] p-8 sm:p-10 ${dark ? 'bg-forest text-ivory' : 'bg-white text-forest'}`}>
      <div className="flex items-start justify-between gap-6">
        <span className={`font-display text-sm font-semibold ${dark ? 'text-citrus' : 'text-citrus-dark'}`}>{String(n).padStart(2, '0')}</span>
        <a href="#contact" data-subject={s.title} aria-label={`Ask about ${s.title}`}><Arrow /></a>
      </div>
      <h3 className="display mt-10 min-h-[2em] max-w-[16ch] text-[clamp(1.9rem,3vw,2.6rem)] font-bold">{s.title}</h3>
      <p className={`mt-4 max-w-md text-[17px] leading-relaxed ${dark ? 'text-ivory/70' : 'text-forest/70'}`}>{s.summary}</p>
      {s.items.length > 0 && (
        <ul className={`mt-auto flex flex-wrap gap-2 pt-10 text-sm`}>
          {s.items.map((it) => (
            <li key={it} className={`rounded-full px-3.5 py-1.5 ${dark ? 'bg-ivory/[.07] text-ivory/80' : 'bg-sage text-forest/80'}`}>{it}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function Small({ s, n }: { s: Service; n: number }) {
  const [open, setOpen] = useState(false);
  return (
    <article id={slug(s.title)} className="group flex h-full scroll-mt-28 flex-col rounded-[22px] bg-ivory p-6 transition-colors hover:bg-white">
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage text-forest transition-colors group-hover:bg-forest group-hover:text-ivory">
          <Icon name={s.icon} className="h-5 w-5" />
        </span>
        <span className="font-display text-sm font-semibold text-citrus-dark">{String(n).padStart(2, '0')}</span>
      </div>
      <h3 className="mt-8 font-display text-[22px] font-semibold leading-tight tracking-tight">{s.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-forest/70">{s.summary}</p>
      {s.items.length > 0 && (
        <>
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-auto flex items-center gap-2 pt-6 text-left text-sm font-semibold text-forest">
            {open ? 'Hide details' : "What's included"}
            <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
          </button>
          <div className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <ul className="overflow-hidden text-sm text-forest/75">
              {s.items.map((it) => (
                <li key={it} className="border-t border-forest/10 py-2 first:mt-3">{it}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </article>
  );
}

export default function Services({ services }: { services: Service[] }) {
  if (services.length === 0) return null;
  const [a, b, ...rest] = services;
  return (
    <section id="services" className="scroll-mt-20 bg-sage py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 className="display text-[clamp(2.4rem,5.4vw,4.4rem)] font-bold lg:col-span-7">Everything you need to move forward.</h2>
          <p className="text-lg leading-relaxed text-forest/70 lg:col-span-4 lg:col-start-9">
            Seven disciplines under one roof. Hire us for one, or for the whole journey from first sketch to ongoing support.
          </p>
        </div>

        <div className="mt-16 grid items-stretch gap-4 lg:grid-cols-12">
          {a && <div className="lg:col-span-6"><Large s={a} n={1} dark /></div>}
          {b && <div className="lg:col-span-6"><Large s={b} n={2} dark={false} /></div>}
        </div>
        {rest.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {rest.map((s, i) => <Small key={s.id} s={s} n={i + 3} />)}
          </div>
        )}
      </div>
    </section>
  );
}
