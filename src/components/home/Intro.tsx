import OneTeam from './OneTeam';
import type { Settings } from '../../lib/types';

const questions = [
  { q: 'What is it for?', a: 'The problem it solves, in one sentence.' },
  { q: 'Who will use it?', a: 'Real people, their devices and their day.' },
  { q: 'How will we know it worked?', a: 'A result you can measure after launch.' },
];

export default function Intro({ s }: { s: Settings }) {
  return (
    <section id="about" className="relative scroll-mt-20">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="relative border-l border-citrus pb-28 pl-8 sm:pb-36 sm:pl-14">
          <span className="absolute -left-[5px] top-0 h-2.5 w-2.5 rounded-full bg-citrus" aria-hidden="true" />

          <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <h2 className="display max-w-[13ch] text-[clamp(2.4rem,5.2vw,4.4rem)] font-bold">{s.about_title}</h2>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-forest/70">Before anything is designed or coded, we answer three questions with you.</p>

              <ol className="mt-10 border-t border-forest/15">
                {questions.map((x) => (
                  <li key={x.q} className="group grid gap-1 border-b border-forest/15 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-6">
                    <span className="font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-semibold tracking-tight">{x.q}</span>
                    <span className="text-[15px] text-moss sm:text-right">{x.a}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-6">
              <OneTeam />
            </div>
          </div>

          <p className="mt-16 max-w-2xl text-lg leading-relaxed text-forest/70 lg:mt-20">
            Design, engineering and testing sit in one team at BlinkBuzz, not three handovers. That's why everything below comes from the same people.
          </p>
        </div>
      </div>
    </section>
  );
}
