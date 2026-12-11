import { useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Container, Crumbs, useSpamGuard } from '../components/ui';
import { supabase, supabaseReady } from '../lib/supabase';
import { useSiteContent } from '../lib/content';
import { useSeo } from '../lib/seo';
import { findService, pickable } from '../lib/services';
import { track } from '../lib/analytics';

const BUDGETS = ['Under NPR 2 lakh (about $1,500)', 'NPR 2–10 lakh ($1,500–7,500)', 'NPR 10–30 lakh ($7,500–22,500)', 'Over NPR 30 lakh ($22,500+)', 'Not sure yet'];
const TIMELINES = ['As soon as possible', 'Within a month', '1–3 months', '3–6 months', 'Flexible'];
const STEPS = ['Service', 'Project', 'Your details'];

/** Request a quote (FR-7): three short steps, so it works well on a phone. */
export default function Quote() {
  const { services, settings } = useSiteContent();
  const [params] = useSearchParams();
  const pre = findService(services, params.get('service'));
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ service: pre?.title ?? '', summary: '', budget: '', timeline: '', name: '', email: '', phone: '', company: '', consent: false });
  const [err, setErr] = useState('');
  const [state, setState] = useState<'form' | 'sending' | 'sent'>('form');
  const guard = useSpamGuard();
  const top = useRef<HTMLDivElement>(null);
  useSeo({ path: '/quote', title: 'Get a quote', description: 'Tell us about your project and get a proposal from Blink Buzz Creation.', noindex: true });

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const go = (n: number) => {
    setErr('');
    setStep(n);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  function next() {
    if (step === 0 && !f.service) return setErr('Choose a service, or “Not sure yet”.');
    if (step === 1 && f.summary.trim().length < 10) return setErr('Tell us a little more about the project (at least a sentence).');
    if (step === 1 && (!f.budget || !f.timeline)) return setErr('Choose a budget range and a timeline.');
    go(step + 1);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < 2) return next();
    if (guard.isBot(e.currentTarget)) return setState('sent');
    if (!f.name.trim()) return setErr('Add your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.email.trim())) return setErr('Check your email address.');
    if (!f.consent) return setErr('Please agree to us using your details to reply.');
    if (!supabaseReady) return setErr(`The form isn't connected yet. Email ${settings.email} instead.`);
    setState('sending');
    const id = crypto.randomUUID();
    const { error } = await supabase.from('quotes').insert({
      id, service: f.service, summary: f.summary.trim(), budget: f.budget, timeline: f.timeline,
      name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), company: f.company.trim(), consent: true,
    });
    if (error) {
      setState('form');
      return setErr(`Your request didn't send. Try again, or email ${settings.email}.`);
    }
    supabase.functions.invoke('notify', { body: { kind: 'quote', id } }).catch(() => {});
    track('quote_request', { service: f.service, budget: f.budget });
    setState('sent');
  }

  if (state === 'sent')
    return (
      <section className="flex min-h-[80vh] items-center pb-20 pt-36">
        <Container className="max-w-3xl">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-citrus"><Icon name="check" className="h-7 w-7" /></span>
          <h1 className="display mt-8 text-[clamp(2.4rem,5vw,4rem)] font-bold">Request received.</h1>
          <p className="mt-5 text-lg leading-relaxed text-forest/75">Thanks, {f.name.split(' ')[0]}. We've emailed you a copy. Someone from our {f.service && f.service !== 'Not sure yet' ? f.service : ''} team will reply within two working days, usually with a few questions and a rough plan.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {settings.scheduling_url && <a href={settings.scheduling_url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-forest px-6 py-3 font-semibold text-ivory">Book an intro call now</a>}
            <Link to="/work" className="rounded-full bg-white px-6 py-3 font-semibold hover:bg-sage">See our work meanwhile</Link>
          </div>
        </Container>
      </section>
    );

  return (
    <section className="pb-28 pt-32 sm:pt-40">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Crumbs items={[{ to: '/', label: 'Home' }, { label: 'Get a quote' }]} />
          <h1 className="display mt-6 text-[clamp(2.6rem,5.4vw,4.6rem)] font-bold">Get a quote.</h1>
          <p className="mt-5 text-lg leading-relaxed text-forest/70">Three short steps. We reply within two working days with questions and a rough plan, never an automatic price.</p>
          <ul className="mt-8 space-y-3 text-forest/80">
            <li className="flex gap-3"><Icon name="check" className="h-5 w-5 shrink-0 text-citrus-dark" />No obligation, and an NDA if you need one</li>
            <li className="flex gap-3"><Icon name="check" className="h-5 w-5 shrink-0 text-citrus-dark" />A real person reads every request</li>
            {settings.scheduling_url && <li className="flex gap-3"><Icon name="check" className="h-5 w-5 shrink-0 text-citrus-dark" /><span>Rather talk? <a href={settings.scheduling_url} target="_blank" rel="noopener noreferrer" className="underline">Book a call</a></span></li>}
          </ul>
        </div>

        <div ref={top} className="scroll-mt-28 lg:col-span-7 lg:col-start-6">
          {/* progress */}
          <ol className="mb-6 grid grid-cols-3 gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s} aria-current={i === step ? 'step' : undefined}>
                <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? 'bg-citrus' : 'bg-sage-2'}`} />
                <span className={`mt-2 block text-sm ${i === step ? 'font-semibold text-forest' : 'text-moss'}`}>{i + 1}. {s}</span>
              </li>
            ))}
          </ol>

          <form onSubmit={submit} className="relative rounded-[28px] bg-white p-6 sm:p-10" noValidate>
            {step === 0 && (
              <fieldset>
                <legend className="font-display text-2xl font-semibold">What do you need?</legend>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[...pickable(services).map((s) => ({ v: s.title, d: s.summary, icon: s.icon })), { v: 'Not sure yet', d: "Describe the problem and we'll suggest where to start.", icon: 'spark' }].map((o) => (
                    <label key={o.v} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition ${f.service === o.v ? 'border-citrus bg-citrus/5' : 'border-forest/10 hover:border-forest/30'}`}>
                      <input type="radio" name="service" value={o.v} checked={f.service === o.v} onChange={() => set('service', o.v)} className="sr-only" />
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${f.service === o.v ? 'bg-citrus text-forest' : 'bg-sage text-forest'}`}><Icon name={o.icon} className="h-4 w-4" /></span>
                      <span>
                        <span className="block font-semibold leading-tight">{o.v}</span>
                        <span className="mt-1 block text-[13px] leading-snug text-moss">{o.d}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <p className="font-display text-2xl font-semibold">Tell us about the project</p>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">Project summary</span>
                  <textarea className="field" rows={5} maxLength={5000} value={f.summary} onChange={(e) => set('summary', e.target.value)} placeholder="What you want to build or find out, who it's for, and anything already in place." />
                </label>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Budget range</legend>
                  <div className="flex flex-wrap gap-2">
                    {BUDGETS.map((b) => (
                      <label key={b} className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition ${f.budget === b ? 'border-forest bg-forest text-ivory' : 'border-forest/15 hover:border-forest/40'}`}>
                        <input type="radio" name="budget" value={b} checked={f.budget === b} onChange={() => set('budget', b)} className="sr-only" />{b}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">When do you want to start?</legend>
                  <div className="flex flex-wrap gap-2">
                    {TIMELINES.map((t) => (
                      <label key={t} className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition ${f.timeline === t ? 'border-forest bg-forest text-ivory' : 'border-forest/15 hover:border-forest/40'}`}>
                        <input type="radio" name="timeline" value={t} checked={f.timeline === t} onChange={() => set('timeline', t)} className="sr-only" />{t}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <p className="font-display text-2xl font-semibold">Where should we reply?</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-sm font-medium">Your name</span><input className="field" autoComplete="name" maxLength={120} value={f.name} onChange={(e) => set('name', e.target.value)} /></label>
                  <label className="block"><span className="mb-1.5 block text-sm font-medium">Email</span><input className="field" type="email" autoComplete="email" maxLength={200} value={f.email} onChange={(e) => set('email', e.target.value)} /></label>
                  <label className="block"><span className="mb-1.5 block text-sm font-medium">Phone <span className="font-normal text-moss">(optional)</span></span><input className="field" type="tel" autoComplete="tel" maxLength={40} value={f.phone} onChange={(e) => set('phone', e.target.value)} /></label>
                  <label className="block"><span className="mb-1.5 block text-sm font-medium">Company <span className="font-normal text-moss">(optional)</span></span><input className="field" autoComplete="organization" maxLength={160} value={f.company} onChange={(e) => set('company', e.target.value)} /></label>
                </div>
                <label className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#F28A3D]" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} />
                  <span className="text-sm text-forest/80">I agree BlinkBuzz may use these details to reply to my request. See the <Link to="/privacy" className="underline">privacy policy</Link>.</span>
                </label>
                <div className="rounded-2xl bg-ivory p-4 text-sm text-forest/75">
                  <p className="font-medium text-forest">Your request</p>
                  <p className="mt-1">{f.service} · {f.budget} · {f.timeline}</p>
                </div>
              </div>
            )}

            {guard.honeypot}
            {err && <p className="mt-5 text-sm font-medium text-red-700" role="alert">{err}</p>}

            <div className="mt-8 flex items-center justify-between gap-3">
              {step > 0 ? <button type="button" onClick={() => go(step - 1)} className="rounded-full px-5 py-3 font-semibold text-forest/70 hover:text-forest">Back</button> : <span />}
              <button type="submit" disabled={state === 'sending'} className="rounded-full bg-citrus px-7 py-3.5 font-semibold text-forest hover:bg-citrus-dark disabled:opacity-60">
                {step < 2 ? 'Continue' : state === 'sending' ? 'Sending…' : 'Send request'}
              </button>
            </div>
          </form>
        </div>
      </Container>
    </section>
  );
}
