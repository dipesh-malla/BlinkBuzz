import { useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

export const Arrow = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

/** The primary action, used once per page and repeated in the closing band. */
export function QuoteButton({ service, children = 'Get a quote', dark = false }: { service?: string; children?: ReactNode; dark?: boolean }) {
  return (
    <Link
      to={service ? `/quote?service=${service}` : '/quote'}
      className={`group inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 font-semibold transition ${dark ? 'bg-citrus text-forest hover:bg-citrus-dark' : 'bg-citrus text-forest hover:bg-citrus-dark'}`}
    >
      {children}
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-ivory transition-transform group-hover:rotate-45">
        <Arrow />
      </span>
    </Link>
  );
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1240px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** Breadcrumb trail; helps visitors and search engines understand where a page sits. */
export function Crumbs({ items }: { items: { to?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-moss">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.to ? <Link to={c.to} className="hover:text-forest">{c.label}</Link> : <span aria-current="page" className="text-forest">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Top of an inner page: breadcrumbs, H1 and intro. */
export function PageHero({ crumbs, title, intro, children, dark = false }: { crumbs?: { to?: string; label: string }[]; title: ReactNode; intro?: ReactNode; children?: ReactNode; dark?: boolean }) {
  return (
    <section className={`pb-16 pt-32 sm:pb-20 sm:pt-40 ${dark ? 'bg-forest text-ivory' : ''}`}>
      <Container>
        {crumbs && <div className={dark ? '[&_*]:!text-ivory/60 [&_[aria-current]]:!text-ivory' : ''}><Crumbs items={crumbs} /></div>}
        <h1 className="display mt-6 max-w-[18ch] text-[clamp(2.6rem,6.4vw,5.4rem)] font-bold">{title}</h1>
        {intro && <div className={`mt-6 max-w-2xl text-lg leading-relaxed ${dark ? 'text-ivory/75' : 'text-forest/70'}`}>{intro}</div>}
        {children && <div className="mt-10">{children}</div>}
      </Container>
    </section>
  );
}

/** Closing prompt at the bottom of every page, linking to the quote form. */
export function ClosingCta({ title = "Let's make something meaningful.", text = 'Tell us what you are planning. We reply within two working days with questions and a rough plan.', service }: { title?: string; text?: string; service?: string }) {
  return (
    <section className="bg-ivory py-16 sm:py-20">
      <Container>
        <div className="relative grid gap-10 overflow-hidden rounded-[36px] bg-forest px-7 py-14 text-ivory sm:px-14 sm:py-20 lg:grid-cols-12 lg:items-end">
        <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[28px] border-ivory/[.06]" aria-hidden="true" />
        <span className="pointer-events-none absolute right-14 top-14 h-4 w-4 rounded-full bg-citrus" aria-hidden="true" />
        <h2 className="display relative text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold lg:col-span-7">{title}</h2>
        <div className="relative lg:col-span-4 lg:col-start-9">
          <p className="text-lg leading-relaxed text-ivory/70">{text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <QuoteButton service={service} dark />
            <Link to="/contact" className="font-semibold text-ivory underline decoration-ivory/30 underline-offset-[6px] hover:decoration-citrus">Or just say hello</Link>
          </div>
        </div>
        </div>
      </Container>
    </section>
  );
}

export function SectionHead({ title, intro, dark = false, className = '' }: { title: ReactNode; intro?: ReactNode; dark?: boolean; className?: string }) {
  return (
    <div className={`grid gap-6 lg:grid-cols-12 lg:items-end ${className}`}>
      <h2 className="display text-[clamp(2.1rem,4.6vw,3.8rem)] font-bold lg:col-span-7">{title}</h2>
      {intro && <p className={`text-lg leading-relaxed lg:col-span-4 lg:col-start-9 ${dark ? 'text-ivory/65' : 'text-forest/70'}`}>{intro}</p>}
    </div>
  );
}

/** Questions buyers ask, as native disclosure widgets (keyboard and screen-reader friendly). */
export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-forest/10 border-y border-forest/10">
      {items.map((f) => (
        <details key={f.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-lg font-semibold tracking-tight sm:text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-forest transition-transform group-open:rotate-45" aria-hidden="true">
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 1v10M1 6h10" /></svg>
            </span>
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-forest/75">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Renders trusted-but-sanitised markdown from the CMS (articles, legal pages). */
export function Markdown({ source, className = '' }: { source: string; className?: string }) {
  const html = DOMPurify.sanitize(marked.parse(source, { async: false }) as string);
  return <div className={`prose-bb ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Spam protection without a puzzle (FR-15): a hidden field bots fill in, and a minimum
 * time on the form. Returns props for the hidden field and a check to call on submit.
 */
export function useSpamGuard() {
  const started = useRef(Date.now());
  return {
    honeypot: <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-px w-px opacity-0" aria-hidden="true" />,
    isBot: (form: HTMLFormElement) => !!(new FormData(form).get('website_url') as string) || Date.now() - started.current < 2500,
  };
}

export function ConsentLine() {
  return (
    <p className="text-xs leading-relaxed text-moss">
      We use your details only to reply to you. See our <Link to="/privacy" className="underline">privacy policy</Link>.
    </p>
  );
}
