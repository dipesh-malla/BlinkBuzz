import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Service, Settings } from '../../lib/types';
import { supabase, supabaseReady } from '../../lib/supabase';
import { track } from '../../lib/analytics';
import { useSpamGuard } from '../ui';
import { Chip, Orbit } from './shared';

type C = { label: string; title: string; lead: string; steps: { text: string }[]; form_title: string };

const BUDGETS = ['Not sure yet', 'Under Rs 1 lakh', 'Rs 1–3 lakh', 'Rs 3–5 lakh', 'Rs 5–10 lakh', 'Over Rs 10 lakh'];
const STARTS = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Just exploring'];

// short names for the service chips
const short = (t: string) =>
  t.replace('Software & Mobile App Development', 'Software & Apps').replace('Graphic & Brand Identity Design', 'Brand Identity').replace('UI/UX & Product Design', 'UI/UX')
    .replace('Software Testing & Quality Assurance', 'Testing & QA').replace('SEO & Website Optimization', 'SEO').replace('Website Maintenance & Technical Support', 'Maintenance');

/** The contact section used on the home page and the Contact page. Saved to the inbox first, then emailed. */
export default function Contact({ c, services, settings, preset }: { c: C; services: Service[]; settings: Settings; preset?: string }) {
  const { search, pathname } = useLocation();
  const order = [...services.filter((s) => s.grp !== 'rd'), ...services.filter((s) => s.grp === 'rd')];
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const guard = useSpamGuard();

  useEffect(() => {
    const s = new URLSearchParams(search).get('service') ?? preset;
    if (s && services.some((x) => x.slug === s)) setPicked([s]);
  }, [search, services, preset]);

  const toggle = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (guard.isBot(form)) return setStatus('sent');
    if (!supabaseReady) {
      setStatus('error');
      setError(`The form isn't connected yet. Email us at ${settings.email} instead.`);
      return;
    }
    const d = new FormData(form);
    const titles = picked.map((p) => services.find((s) => s.slug === p)?.title ?? p);
    setStatus('sending');
    const id = crypto.randomUUID();
    const { error } = await supabase.from('messages').insert({
      id,
      kind: picked.length === 1 && picked[0] === 'research-and-development' ? 'rnd' : 'contact',
      consent: true,
      name: String(d.get('name') ?? '').trim(),
      email: String(d.get('email') ?? '').trim(),
      phone: String(d.get('phone') ?? '').trim(),
      company: String(d.get('company') ?? '').trim(),
      subject: titles.join(', ').slice(0, 200),
      service: titles.join(', ').slice(0, 200),
      budget: String(d.get('budget') ?? ''),
      start_when: String(d.get('start') ?? ''),
      body: String(d.get('body') ?? '').trim(),
      source_page: pathname.slice(0, 200),
    });
    if (error) {
      setStatus('error');
      setError(`Your message didn't send. Try again, or email ${settings.email}.`);
      return;
    }
    supabase.functions.invoke('notify', { body: { kind: 'message', id } }).catch(() => {});
    track('form_submit', { form: 'contact', service: picked.join(',') });
    form.reset();
    setPicked([]);
    setStatus('sent');
  }

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="cbox">
          <Orbit style={{ left: -200, bottom: -230 }} size={420} light dot={[250, 60]} small={false} />
          <svg className="deco nomask" style={{ right: -40, top: -30, width: 320, height: 200, zIndex: 1 }} viewBox="0 0 320 200" aria-hidden="true">
            <path d="M0 40 C 90 10, 170 70, 240 50 C 280 40, 300 20, 320 10" fill="none" stroke="url(#rOr)" strokeWidth="26" strokeLinecap="round" opacity=".9" />
          </svg>
          <div className="l">
            <Chip dark>{c.label}</Chip>
            <h2>{c.title}</h2>
            <p>{c.lead}</p>
            <ol className="next">{c.steps.map((s, i) => <li key={s.text}><b>{i + 1}</b><span>{s.text}</span></li>)}</ol>
            <div className="info">
              <div>Email<a href={`mailto:${settings.email}`}><strong>{settings.email}</strong></a></div>
              {settings.phone && <div>Phone<a href={`tel:${settings.phone.replace(/\s/g, '')}`}><strong>{settings.phone}</strong></a></div>}
              <div>Based in<strong>{settings.address}</strong></div>
            </div>
          </div>
          {status === 'sent' ? (
            <div className="form sent" role="status">
              <span className="okmark" aria-hidden="true">✓</span>
              <h3>Message sent.</h3>
              <p>Thanks. We've emailed you a copy and will reply within two working days.</p>
              <button type="button" className="btn dark" onClick={() => setStatus('idle')}>Send another message</button>
            </div>
          ) : (
            <form className="form cform" id="form" onSubmit={onSubmit}>
              <h3>{c.form_title}</h3>
              <div className="grid">
                <label>Your name<input name="name" required maxLength={120} autoComplete="name" placeholder="Full name" /></label>
                <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" placeholder="you@company.com" /></label>
                <label>Phone <span className="opt">(optional)</span><input name="phone" type="tel" maxLength={40} autoComplete="tel" placeholder="+977" /></label>
                <label>Company <span className="opt">(optional)</span><input name="company" maxLength={160} autoComplete="organization" /></label>
                <fieldset className="full">
                  <legend>What do you need help with?</legend>
                  <div className="chips2">
                    {order.map((s) => (
                      <button type="button" key={s.slug} className={picked.includes(s.slug) ? 'on' : ''} aria-pressed={picked.includes(s.slug)} onClick={() => toggle(s.slug)}>{short(s.title)}</button>
                    ))}
                  </div>
                </fieldset>
                <label>Budget range<select name="budget" defaultValue={BUDGETS[0]}>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select></label>
                <label>When do you want to start?<select name="start" defaultValue={STARTS[1]}>{STARTS.map((b) => <option key={b}>{b}</option>)}</select></label>
                <label className="full">Tell us about your project<textarea name="body" required minLength={2} maxLength={5000} rows={4} placeholder="What you want to build, who it's for, and any deadline." /></label>
              </div>
              {guard.honeypot}
              <div className="row">
                <label className="consent"><input type="checkbox" required name="consent" /> <span>I agree BlinkBuzz may use these details to reply. <Link to="/privacy">Privacy policy</Link></span></label>
                <button className="btn orange" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'} <span className="ar" aria-hidden="true">→</span></button>
              </div>
              {status === 'error' && <p className="err" role="alert">{error}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
