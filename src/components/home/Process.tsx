import { useEffect, useRef, useState } from 'react';
import { process } from '../../content/home';

/** Dark, connected steps. The orange line fills as the section scrolls through view. */
export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.25);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); update(); }
      else window.removeEventListener('scroll', onScroll);
    });
    io.observe(el);
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, []);

  const reached = (i: number) => progress >= i / (process.length - 1) - 0.02;

  return (
    <section id="approach" className="scroll-mt-20 bg-forest py-24 text-ivory sm:py-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h2 className="display text-[clamp(2.4rem,5.4vw,4.4rem)] font-bold lg:col-span-7">From first thought to final experience.</h2>
          <p className="text-lg leading-relaxed text-ivory/65 lg:col-span-4 lg:col-start-9">One connected process, so nothing is lost between the idea, the design and the code.</p>
        </div>

        <div ref={ref} className="relative mt-20">
          {/* horizontal track (desktop) */}
          <div className="absolute left-0 right-0 top-[11px] hidden h-px bg-ivory/15 lg:block" aria-hidden="true">
            <div className="h-full origin-left bg-citrus" style={{ transform: `scaleX(${progress})` }} />
          </div>
          {/* vertical track (mobile) */}
          <div className="absolute bottom-0 left-[11px] top-0 w-px bg-ivory/15 lg:hidden" aria-hidden="true">
            <div className="w-full origin-top bg-citrus" style={{ height: `${progress * 100}%` }} />
          </div>

          <ol className="grid gap-12 lg:grid-cols-5 lg:gap-8">
            {process.map((step, i) => (
              <li key={step.name} className="relative pl-12 lg:pl-0 lg:pt-14">
                <span className={`absolute left-0 top-0 flex h-[23px] w-[23px] items-center justify-center rounded-full border transition-colors duration-500 ${reached(i) ? 'border-citrus bg-citrus' : 'border-ivory/25 bg-forest'}`} aria-hidden="true">
                  <span className={`h-1.5 w-1.5 rounded-full ${reached(i) ? 'bg-forest' : 'bg-ivory/30'}`} />
                </span>
                <p className="font-display text-sm text-ivory/45">Step {i + 1}</p>
                <h3 className="display mt-2 text-3xl font-bold">{step.name}</h3>
                <p className="mt-3 max-w-[22ch] leading-relaxed text-ivory/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
