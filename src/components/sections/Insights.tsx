import { Link } from 'react-router-dom';
import type { Post } from '../../lib/types';

type C = { label: string; title: string; text: string };

export default function Insights({ c, posts }: { c: C; posts: Post[] }) {
  const list = posts.slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="insights" id="insights">
      <svg className="deco" style={{ left: -70, top: 120, width: 220, height: 420 }} viewBox="0 0 220 420" aria-hidden="true">
        <path d="M0 30 C 120 60, 170 160, 120 250 C 80 320, 40 360, 0 400" fill="none" stroke="url(#rOr)" strokeWidth="48" strokeLinecap="round" />
      </svg>
      <svg className="deco" style={{ right: -80, top: 0, width: 360, height: 520 }} viewBox="0 0 360 520" aria-hidden="true">
        <path d="M360 0 C 240 60, 280 220, 200 300 C 140 360, 160 460, 240 520 L360 520 Z" fill="#E2E9DF" opacity=".8" />
      </svg>
      <div className="wrap">
        <div className="row2">
          <div className="ins">
            <div className="eyebrow">{c.label}</div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <Link to="/insights">View All Articles <span style={{ color: '#F28A3D' }}>→</span></Link>
          </div>
          <div className="posts">
            {list.map((p) => (
              <Link className="post" key={p.slug} to={`/insights/${p.slug}`}>
                <div className="im" style={{ backgroundImage: p.cover_url ? `url(${p.cover_url})` : 'url(/img/post1-v2.webp)' }} />
                <div className="bd"><b>{p.title}</b><span>{p.category}</span></div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
