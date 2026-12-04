import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Project, Testimonial } from '../../lib/types';
import { supabase, supabaseReady } from '../../lib/supabase';
import { Btn, Chip, Dots, Orbit, Lines } from './shared';

type C = { label: string; title: string; show_share: boolean; share_title: string; share_text: string };

const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export default function Testimonials({ c, items, projects }: { c: C; items: Testimonial[]; projects: Project[] }) {
  // featured first, then the rest; the side column shows two at a time and the arrows page through
  const feat = items.find((t) => t.featured) ?? items[0];
  const rest = items.filter((t) => t !== feat);
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rest.length / 2));
  const side = rest.slice(page * 2, page * 2 + 2);
  const [sharing, setSharing] = useState(false);
  if (!feat) return null;
  const proj = feat.project_slug ? projects.find((p) => p.slug === feat.project_slug) : undefined;
  return (
    <section className="tst" id="testimonials">
      <svg className="deco" style={{ left: -60, top: 60, width: 460, height: 560 }} viewBox="0 0 460 560" aria-hidden="true"><path d="M0 40 C 180 0, 300 120, 260 260 C 230 360, 330 460, 300 560 L0 560 Z" fill="#E2E9DF" opacity=".8" /></svg>
      <Dots style={{ right: 60, top: 70, width: 300, height: 200 }} />
      <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
        <div className="head">
          <div><Chip>{c.label}</Chip><h2><Lines text={c.title} /></h2></div>
          {pages > 1 && (
            <div className="tnav">
              <div className="tdots">{Array.from({ length: pages }, (_, i) => <i key={i} className={i === page ? 'on' : ''} />)}</div>
              <div className="arrows">
                <button type="button" aria-label="Previous quotes" onClick={() => setPage((p) => (p - 1 + pages) % pages)}>←</button>
                <button type="button" aria-label="Next quotes" className="on" onClick={() => setPage((p) => (p + 1) % pages)}>→</button>
              </div>
            </div>
          )}
        </div>
        <div className={`tgrid${side.length ? '' : ' solo'}`}>
          <figure className="tfeat">
            <Orbit style={{ right: -130, bottom: -150 }} size={400} light dot={[60, 60]} small={false} />
            <div className="mark" aria-hidden="true">“</div>
            <blockquote>{feat.quote}</blockquote>
            <figcaption className="who">
              {feat.photo_url ? <img className="av" src={feat.photo_url} alt="" /> : <div className="av">{initials(feat.name)}</div>}
              <div><b>{feat.name}</b><span>{feat.role}</span></div>
              {proj && (
                <Link className="proj" to={`/portfolio/${proj.slug}`}>
                  <i style={{ backgroundImage: proj.image_url ? `url(${proj.image_url})` : undefined }} />
                  <div><span>Project</span><b>View case study →</b></div>
                </Link>
              )}
            </figcaption>
          </figure>
          {side.length > 0 && (
            <div className="tside">
              {side.map((t) => (
                <figure className="tcard" key={t.id}>
                  <div className="stars" aria-hidden="true">★★★★★</div>
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption className="who">
                    {t.photo_url ? <img src={t.photo_url} alt="" /> : <i>{initials(t.name)}</i>}
                    <div><b>{t.name}</b>{t.role}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
        {c.show_share && (sharing ? <ShareForm onDone={() => setSharing(false)} /> : (
          <div className="tshare">
            <span><b>{c.share_title}</b>{c.share_text}</span>
            <Btn tone="dark" onClick={() => setSharing(true)} style={{ padding: '11px 18px', fontSize: 13 }}>Share your experience</Btn>
          </div>
        ))}
      </div>
    </section>
  );
}

function ShareForm({ onDone }: { onDone: () => void }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (String(d.get('website') ?? '')) return setState('sent');
    if (!supabaseReady) return setState('error');
    setState('sending');
    const id = crypto.randomUUID();
    const { error } = await supabase.from('testimonials').insert({
      id, source: 'submitted',
      quote: String(d.get('quote')).trim(), name: String(d.get('name')).trim(),
      role: String(d.get('role') ?? '').trim(), email: String(d.get('email') ?? '').trim(),
    });
    if (error) return setState('error');
    supabase.functions.invoke('notify', { body: { kind: 'testimonial', id } }).catch(() => {});
    setState('sent');
  }
  if (state === 'sent') return <div className="tshare" role="status"><span><b>Thank you.</b>We'll check it with you before it goes on the site.</span><button type="button" className="btn dark" onClick={onDone}>Close</button></div>;
  return (
    <form className="tform" onSubmit={submit}>
      <label className="full">Your words<textarea name="quote" required minLength={10} maxLength={600} rows={3} placeholder="What was it like working with us?" /></label>
      <label>Name<input name="name" required maxLength={120} autoComplete="name" /></label>
      <label>Role and company<input name="role" maxLength={160} placeholder="e.g. Founder, Himalaya Care" /></label>
      <label>Email (not shown)<input name="email" type="email" maxLength={200} autoComplete="email" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hp-trap" aria-hidden="true" />
      <div className="row">
        {state === 'error' && <span role="alert" style={{ color: '#B3412E', fontSize: 13 }}>That didn't send. Please try again.</span>}
        <button type="button" className="btn" onClick={onDone} style={{ background: '#fff' }}>Cancel</button>
        <button className="btn dark" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send for approval'}</button>
      </div>
    </form>
  );
}
