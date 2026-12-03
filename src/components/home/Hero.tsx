import HeroMark from './HeroMark';
import { disciplines } from '../../content/home';
import type { Settings } from '../../lib/types';

export default function Hero({ s }: { s: Settings }) {
  const [first, ...rest] = s.hero_title.split(/(?<=\.)\s+/);
  return (
    <section id="top" className="relative overflow-hidden pt-28 sm:pt-32">
      <div className="mx-auto grid max-w-[1240px] items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-4">
        <div className="relative z-10 py-6 lg:py-16">
          <p className="rise text-[15px] text-moss">{s.hero_kicker}</p>
          <h1 className="display mt-6 text-[clamp(3rem,7vw,5.6rem)] font-bold">
            <span className="rise block whitespace-nowrap [animation-delay:80ms]">{first}</span>
            {rest.length > 0 && <span className="rise block whitespace-nowrap text-forest/45 [animation-delay:180ms]">{rest.join(' ')}</span>}
          </h1>
          <p className="rise mt-8 max-w-[30rem] text-lg leading-relaxed text-forest/75 [animation-delay:280ms]">{s.hero_subtitle}</p>
          <div className="rise mt-10 flex flex-wrap items-center gap-3 [animation-delay:360ms]">
            <a href="#contact" className="group inline-flex items-center gap-3 rounded-full bg-citrus py-2 pl-6 pr-2 font-semibold text-forest transition hover:bg-citrus-dark">
              Start a project
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-ivory transition-transform group-hover:rotate-45">
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 11 11 5M6 5h5v5" /></svg>
              </span>
            </a>
            <a href="#services" className="rounded-full px-6 py-3.5 font-semibold text-forest underline decoration-forest/25 underline-offset-[6px] transition hover:decoration-citrus">
              Explore services
            </a>
          </div>
        </div>
        <div className="rise relative -mx-6 [animation-delay:200ms] sm:mx-0">
          <HeroMark />
          {/* the disciplines orbit the mark */}
          {disciplines.map((d, i) => {
            const pos = ['left-[2%] top-[18%]', 'right-[0%] top-[30%]', 'left-[8%] bottom-[16%]', 'right-[6%] bottom-[8%]'][i];
            return (
              <span key={d} className={`float-slow absolute ${pos} rounded-full bg-white px-4 py-2 text-sm font-medium shadow-[0_10px_30px_-12px_rgba(20,37,29,.35)]`} style={{ animationDelay: `${-i * 2.4}s` }}>
                {d}
              </span>
            );
          })}
        </div>
      </div>

      {/* the orange thread starts here and runs down into the intro */}
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="ml-3 h-20 w-px bg-gradient-to-b from-transparent to-citrus sm:h-28" aria-hidden="true" />
      </div>
    </section>
  );
}
