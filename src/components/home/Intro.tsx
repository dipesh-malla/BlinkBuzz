import type { Settings } from '../../lib/types';

export default function Intro({ s }: { s: Settings }) {
  return (
    <section id="about" className="relative">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="relative border-l border-citrus pl-8 sm:pl-14">
          <span className="absolute -left-[5px] top-0 h-2.5 w-2.5 rounded-full bg-citrus" aria-hidden="true" />
          <h2 className="display max-w-[15ch] text-[clamp(2.4rem,6vw,5rem)] font-bold">{s.about_title}</h2>
          <div className="mt-12 grid gap-10 pb-28 sm:pb-36 lg:grid-cols-12">
            <p className="text-lg leading-relaxed text-forest/75 lg:col-span-5 lg:col-start-6">{s.about_body}</p>
            <p className="text-sm leading-relaxed text-moss lg:col-span-2 lg:col-start-11">
              {s.legal_name}
              <br />
              {s.address}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
