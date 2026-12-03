import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';
import { useSiteContent } from '../../lib/content';
import { supabase, supabaseReady } from '../../lib/supabase';
import { track } from '../../lib/analytics';
import { useSpamGuard } from '../ui';

const CONSENT = 'I agree to receive occasional BlinkBuzz emails and can unsubscribe at any time.';

function Newsletter() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');
  const guard = useSpamGuard();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (guard.isBot(form)) return setState('done');
    const email = String(new FormData(form).get('email') ?? '').trim();
    if (!supabaseReady) return setState('error');
    setState('busy');
    const { error } = await supabase.from('subscribers').insert({ email, consent_text: CONSENT });
    if (error && error.code !== '23505') {
      setErr('That didn’t work. Check the address and try again.');
      return setState('error');
    }
    track('newsletter_signup');
    setState('done');
  }

  if (state === 'done') return <p className="text-sm text-ivory">You're on the list. Thanks for subscribing.</p>;
  return (
    <form onSubmit={onSubmit} className="relative">
      <label htmlFor="nl-email" className="text-sm font-semibold text-ivory">Insights by email</label>
      <p className="mt-1 text-sm">Occasional notes on research, building and design. No spam.</p>
      <div className="mt-4 flex gap-2">
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className="min-w-0 flex-1 rounded-full border border-ivory/15 bg-ivory/[.06] px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/40 outline-none focus:border-citrus" />
        <button disabled={state === 'busy'} className="shrink-0 rounded-full bg-citrus px-4 py-2.5 sm:px-5 text-sm font-semibold text-forest hover:bg-citrus-dark disabled:opacity-60">{state === 'busy' ? '…' : 'Subscribe'}</button>
      </div>
      {guard.honeypot}
      <p className="mt-2 text-xs text-ivory/45">{CONSENT} <Link to="/privacy" className="underline">Privacy</Link>.</p>
      {state === 'error' && <p className="mt-1 text-xs text-[#ffb4a0]" role="alert">{err || 'Sign-up isn’t available right now.'}</p>}
    </form>
  );
}

export default function Footer() {
  const { settings: s, services, posts } = useSiteContent();
  const socials = Object.entries(s.socials ?? {}).filter(([, v]) => v);
  return (
    <footer className="bg-forest-deep pb-10 pt-16 text-ivory/60">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" aria-label="BlinkBuzz home"><Logo /></Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">{s.footer_tagline}</p>
            <div className="mt-8 max-w-sm"><Newsletter /></div>
          </div>
          <nav className="md:col-span-3 md:col-start-6" aria-label="Services">
            <p className="text-sm font-semibold text-ivory">Services</p>
            <ul className="mt-4 space-y-2 text-sm">
              {services.map((x) => <li key={x.slug}><Link to={`/services/${x.slug}`} className="hover:text-ivory">{x.title}</Link></li>)}
            </ul>
          </nav>
          <nav className="md:col-span-2" aria-label="Company">
            <p className="text-sm font-semibold text-ivory">Company</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-ivory">About</Link></li>
              <li><Link to="/portfolio" className="hover:text-ivory">Work</Link></li>
              {posts.length > 0 && <li><Link to="/insights" className="hover:text-ivory">Insights</Link></li>}
              <li><Link to="/careers" className="hover:text-ivory">Careers</Link></li>
              <li><Link to="/contact" className="hover:text-ivory">Contact</Link></li>
              <li><Link to="/quote" className="hover:text-ivory">Get a quote</Link></li>
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-ivory">Contact</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href={`mailto:${s.email}`} className="hover:text-ivory">{s.email}</a></li>
              {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hover:text-ivory">{s.phone}</a></li>}
              <li>{s.address}</li>
              {socials.map(([k, v]) => <li key={k}><a href={v} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-ivory">{k}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s.legal_name}. {s.address}.</p>
          <div className="flex flex-wrap gap-5">
            <Link to="/privacy" className="hover:text-ivory">Privacy policy</Link>
            <Link to="/terms" className="hover:text-ivory">Terms</Link>
            <button onClick={() => window.dispatchEvent(new Event('bb-cookie-settings'))} className="hover:text-ivory">Cookie settings</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
