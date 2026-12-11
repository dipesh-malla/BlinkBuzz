import '../styles/home.css';
import { useSiteContent } from '../lib/content';
import { withDefaults, fallbackSections, type SectionKind } from '../lib/home';
import { useSeo } from '../lib/seo';
import { Btn, Gradients, Orbit } from '../components/sections/shared';
import PageTop, { BlockHead } from '../components/sections/PageTop';
import Story from '../components/sections/Story';
import Process from '../components/sections/Process';
import Contact from '../components/sections/Contact';

export default function About() {
  const { settings: s, team, sections, services, projects } = useSiteContent();
  useSeo({ path: '/about', title: 'About Us', description: `${s.legal_name} is a software and digital product company in Kathmandu, started by classmates who kept building together. One team for research, design and development.` });
  const sec = (k: SectionKind) => withDefaults<any>(sections.find((x) => x.kind === k) ?? fallbackSections.find((x) => x.kind === k)!);
  const values = s.values_list ?? [];
  const pr = projects.find((p) => p.slug === 'prayogya');
  const people = [...team].sort((a, b) => Number(b.is_founder) - Number(a.is_founder) || a.sort_order - b.sort_order);

  return (
    <div className="hp">
      <Gradients />
      <PageTop
        crumbs={[{ to: '/', label: 'Home' }, { label: 'About' }]}
        chip="About us"
        title={<>One team, from first question to <em>launch.</em></>}
        lead={s.mission}
        art={
          <div className="art" aria-hidden="true">
            <Orbit style={{ right: -40, top: -20 }} size={420} dot={[60, 70]} small={false} />
            <div className="frame photo"><img src="/img/prayogya-who-students.webp" alt="" /></div>
            <div className="tagc" style={{ left: 0, bottom: 40 }}><b>Kathmandu, Nepal</b>Working with clients worldwide</div>
          </div>
        }
      />

      <Story c={sec('story')} hideCta />

      {values.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="What we believe" title={<>How we like<br />to work.</>} text="The things we hold on to on every project, big or small." />
            <div className="vals">{values.map((v, i) => <div key={v.name}><b>{i + 1}</b><h3>{v.name}</h3><p>{v.text}</p></div>)}</div>
          </div>
        </section>
      )}

      <div id="how-we-work" style={{ height: 50 }} />
      <Process c={sec('process')} />

      {people.length > 0 && (
        <section className="blk">
          <div className="wrap">
            <BlockHead chip="The team" title="The people behind BlinkBuzz." />
            <div className="team">
              {people.map((m) => (
                <article key={m.id}>
                  <div className="ph" style={m.photo_url ? { backgroundImage: `url(${m.photo_url})` } : undefined}>{!m.photo_url && m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
                  <h3>{m.name}</h3>
                  <p>{m.role}</p>
                  {m.bio && <p style={{ marginTop: 6 }}>{m.bio}</p>}
                  {m.linkedin_url && <a href={m.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {pr && (
        <section className="blk">
          <div className="wrap">
            <div className="prband">
              <div className="im" style={{ backgroundImage: `url(${pr.gallery[0] || pr.image_url})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundColor: '#0F1E17' }} />
              <div className="tx">
                <Orbit style={{ right: -120, bottom: -140 }} size={360} light small={false} dot={[60, 60]} />
                <span className="chip" style={{ background: 'rgba(245,243,236,.08)', color: '#F5F3EC' }}><i />Our own project</span>
                <h2 style={{ marginTop: 16 }}>Prayogya</h2>
                <p>{pr.summary}</p>
                <div className="acts">
                  <Btn to={`/work/${pr.slug}`}>Read the story</Btn>
                  {pr.url && <a href={pr.url} target="_blank" rel="noopener noreferrer">Visit {pr.url.replace(/^https?:\/\//, '')} ↗</a>}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <Contact c={sec('contact')} services={services} settings={s} />
    </div>
  );
}
