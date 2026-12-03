import { whyPoints } from '../../content/home';
import type { Settings } from '../../lib/types';

export default function Why({ s }: { s: Settings }) {
  const [a, b, c, d] = whyPoints;
  const Point = ({ p, align }: { p: (typeof whyPoints)[number]; align: string }) => (
    <div className={align}>
      <h3 className="font-display text-xl font-semibold tracking-tight">{p.name}</h3>
      <p className="mt-2 leading-relaxed text-forest/65">{p.text}</p>
    </div>
  );
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr_1fr] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-20">
          <Point p={a} align="lg:col-start-1 lg:row-start-1 lg:pt-6" />
          <Point p={b} align="lg:col-start-3 lg:row-start-1 lg:pt-6 lg:text-right" />
          <div className="flex items-center justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="relative flex aspect-square w-full max-w-[480px] items-center justify-center rounded-full bg-sage p-10 text-center sm:p-16">
              <span className="absolute right-[14%] top-[12%] h-4 w-4 rounded-full bg-citrus" aria-hidden="true" />
              <p className="display text-[clamp(2rem,4vw,3.4rem)] font-bold">
                Why BlinkBuzz?
                <span className="mx-auto mt-5 block max-w-[28ch] font-sans text-lg font-normal leading-relaxed tracking-normal text-forest/70">{s.mission}</span>
              </p>
            </div>
          </div>
          <Point p={c} align="lg:col-start-1 lg:row-start-2 lg:self-end lg:pb-6" />
          <Point p={d} align="lg:col-start-3 lg:row-start-2 lg:self-end lg:pb-6 lg:text-right" />
        </div>
      </div>
    </section>
  );
}
