import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';
import '../../styles/home.css';
import { pillars, servicePath } from '../../lib/services';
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
    const id = crypto.randomUUID();
    const { error } = await supabase.from('subscribers').insert({ id, email, consent_text: CONSENT });
    if (error && error.code !== '23505') {
      setErr('That didn’t work. Check the address and try again.');
      return setState('error');
    }
    if (!error) supabase.functions.invoke('notify', { body: { kind: 'subscriber', id } }).catch(() => {});
    track('newsletter_signup');
    setState('done');
  }

  if (state === 'done') return <p style={{ fontSize: 13, color: '#F5F3EC', marginTop: 12 }}>You're on the list. Thanks for subscribing.</p>;
  return (
    <form onSubmit={onSubmit} style={{ position: 'relative' }}>
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <div className="nl">
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="Your email address" />
        <button disabled={state === 'busy'} aria-label="Subscribe">{state === 'busy' ? '…' : '→'}</button>
      </div>
      {guard.honeypot}
      <p className="consent">{CONSENT} <Link to="/privacy">Privacy</Link>.</p>
      {state === 'error' && <p className="consent" style={{ color: '#ffb4a0' }} role="alert">{err || 'Sign-up isn’t available right now.'}</p>}
    </form>
  );
}

const ICON: Record<string, string> = { linkedin: 'in', facebook: 'f', instagram: 'ig', youtube: 'yt', x: 'x', twitter: 'x', tiktok: 'tt', github: 'gh' };

export default function Footer() {
  const { settings: s, services, posts, events } = useSiteContent();
  const socials = Object.entries(s.socials ?? {}).filter(([, v]) => v);
  return (
    <div className="hp">
      <div className="prefoot" aria-hidden="true">
        <svg viewBox="0 0 1440 150" preserveAspectRatio="none">
          <path d="M0 70 C 260 20, 520 110, 820 70 C 1080 36, 1280 96, 1440 50 L1440 150 L0 150 Z" fill="#CFDACB" opacity=".6" />
          <path d="M0 110 C 300 70, 620 140, 940 104 C 1180 78, 1330 120, 1440 96 L1440 150 L0 150 Z" fill="#14251D" />
        </svg>
      </div>
      <footer>
        <div className="fr ribbon" aria-hidden="true" />
        <div className="wrap">
          <div>
            <Link to="/" aria-label="BlinkBuzz home"><Logo /></Link>
            <p style={{ marginTop: 14, fontSize: 13, maxWidth: 250 }}>{s.footer_tagline}</p>
            {socials.length > 0 && (
              <div className="soc">
                {socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer" aria-label={k}>{ICON[k.toLowerCase()] ?? k.slice(0, 2)}</a>)}
              </div>
            )}
          </div>
          <nav aria-label="Services">
            <h5>Services</h5>
            <ul>
              {pillars(services).map((x) => <li key={x.slug}><Link to={servicePath(x)}>{x.title}</Link></li>)}
              <li><Link to="/services">All services</Link></li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <h5>Company</h5>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/about#how-we-work">How We Work</Link></li>
              <li><Link to="/work">Work</Link></li>
              {posts.length > 0 && <li><Link to="/insights">Insights</Link></li>}
              <li><Link to="/careers">Careers</Link></li>
            </ul>
          </nav>
          <nav aria-label="Support">
            <h5>Support</h5>
            <ul>
              {events.length > 0 && <li><Link to="/#events">Events</Link></li>}
              <li><Link to="/#faq">FAQs</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </nav>
          <div>
            <h5>Subscribe to our newsletter</h5>
            <p style={{ fontSize: 12.5 }}>Occasional notes on research, building and design.</p>
            <Newsletter />
            <p style={{ fontSize: 12.5, marginTop: 22 }}>
              <a href={`mailto:${s.email}`}>{s.email}</a>
              {s.phone && <><br /><a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></>}
              <br />{s.address}
            </p>
          </div>
        </div>
        <div className="bot">
          <span>© {new Date().getFullYear()} {s.legal_name}. All rights reserved. <span style={{ opacity: 0.7 }}>Illustrations and photos: <a href="https://www.freepik.com" target="_blank" rel="noopener noreferrer">Freepik</a></span></span>
          <span className="links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <button onClick={() => window.dispatchEvent(new Event('bb-cookie-settings'))}>Cookie settings</button>
          </span>
        </div>
      </footer>
    </div>
  );
}
