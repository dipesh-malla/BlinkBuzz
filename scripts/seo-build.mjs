// After `vite build`: writes one HTML file per public page with its own title, description,
// canonical URL and share tags, plus sitemap.xml. Search engines and link previews then see
// the right text for every page, and deep links return 200 instead of GitHub Pages' 404.
// dist/404.html stays as the fallback for anything unknown.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SITE = 'https://www.blinkbuzz.com.np';
const clean = (v) => String(v ?? '').trim().replace(/^[A-Z_]+=/, '').replace(/^['"]|['"]$/g, '').trim();
const URL_ = clean(process.env.VITE_SUPABASE_URL);
const KEY = clean(process.env.VITE_SUPABASE_ANON_KEY);
const base = (URL_ && !/^https?:\/\//.test(URL_) ? `https://${URL_}` : URL_).replace(/\/$/, '');

async function rows(path) {
  if (!base || !KEY) return [];
  try {
    const r = await fetch(`${base}/rest/v1/${path}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    return r.ok ? await r.json() : [];
  } catch {
    return [];
  }
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const [settingsRows, services, projects, posts, seo] = await Promise.all([
  rows('site_settings?select=company_name,site_title,footer_tagline,og_image_url&id=eq.1'),
  rows('services?select=slug,title,summary,seo_title,seo_description&published=eq.true&slug=not.is.null&order=sort_order'),
  rows('projects?select=slug,name,summary,seo_description,image_url&published=eq.true&slug=not.is.null&order=sort_order'),
  rows('posts?select=slug,title,excerpt,seo_description,cover_url,published_at&published=eq.true'),
  rows('page_seo?select=*'),
]);
const st = settingsRows[0] ?? {};
const brand = st.company_name || 'BlinkBuzz';
const siteTitle = st.site_title || 'BlinkBuzz · Research, product development and design';
const defDesc = st.footer_tagline || 'Research, product development and design for startups, businesses and organisations.';
const defImg = st.og_image_url || `${SITE}/og-image.png`;
const seoBy = Object.fromEntries(seo.map((r) => [r.path, r]));

const pages = [
  { path: '/', title: siteTitle, desc: defDesc, priority: '1.0' },
  { path: '/about', title: `About | ${brand}`, desc: 'A company built by classmates who already worked well together: research, product development and design in Kathmandu.' },
  { path: '/services', title: `Services | ${brand}`, desc: 'Research and development, product development and product design, plus web, app, brand and UI/UX services.', priority: '0.9' },
  ...services.map((s) => ({ path: `/services/${s.slug}`, title: `${s.seo_title || s.title} | ${brand}`, desc: s.seo_description || s.summary, priority: '0.9' })),
  { path: '/portfolio', title: `Work | ${brand}`, desc: 'Case studies and sample projects: research, product development and design.' },
  ...projects.map((p) => ({ path: `/portfolio/${p.slug}`, title: `${p.name} | ${brand}`, desc: p.seo_description || p.summary, img: p.image_url })),
  ...(posts.length ? [{ path: '/insights', title: `Insights | ${brand}`, desc: 'Articles on research, business intelligence, product building and design.' }] : []),
  ...posts.map((p) => ({ path: `/insights/${p.slug}`, title: `${p.title} | ${brand}`, desc: p.seo_description || p.excerpt, img: p.cover_url, lastmod: p.published_at })),
  { path: '/contact', title: `Contact | ${brand}`, desc: 'Get in touch: email, phone and a contact form. We reply within two working days.' },
  { path: '/quote', title: `Get a quote | ${brand}`, desc: 'Tell us about your research, development or design project and get a proposal.', priority: '0.8' },
  { path: '/careers', title: `Careers and collaboration | ${brand}`, desc: 'Open roles, internships and partnerships with BlinkBuzz.' },
  { path: '/privacy', title: `Privacy policy | ${brand}`, desc: 'How BlinkBuzz handles personal data.', priority: '0.2' },
  { path: '/terms', title: `Terms of use | ${brand}`, desc: 'Terms for using the BlinkBuzz website.', priority: '0.2' },
];

const shell = readFileSync('dist/index.html', 'utf8');
function render(p) {
  const o = seoBy[p.path] ?? {};
  const title = o.title || p.title;
  const desc = o.description || p.desc || defDesc;
  const img = o.image_url || p.img || defImg;
  const url = SITE + p.path;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(brand)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/\s*<meta property="og:[^"]+"[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`);
}

for (const p of pages) {
  const file = p.path === '/' ? 'dist/index.html' : join('dist', p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(p));
}
copyFileSync('dist/index.html', 'dist/404.html');

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${(p.lastmod ?? today).slice(0, 10)}</lastmod><priority>${p.priority ?? '0.6'}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync('dist/sitemap.xml', sitemap);
console.log(`seo-build: ${pages.length} pages${base ? '' : ' (no Supabase env: service/case-study pages skipped)'}, sitemap.xml, 404.html`);
