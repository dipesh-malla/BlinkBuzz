// After `vite build`: writes one HTML file per public page with its own title, description,
// canonical URL and share tags, plus sitemap.xml. Search engines and link previews then see
// the right text for every page, and deep links return 200 instead of GitHub Pages' 404.
// dist/404.html stays as the fallback for anything unknown.
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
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
  rows('site_settings?select=company_name,legal_name,site_title,footer_tagline,hero_subtitle,og_image_url,email&id=eq.1'),
  rows('services?select=slug,title,summary,seo_title,seo_description,offerings&published=eq.true&slug=not.is.null&order=sort_order'),
  rows('projects?select=slug,name,summary,seo_description,image_url,is_sample&published=eq.true&slug=not.is.null&order=sort_order'),
  rows('posts?select=slug,title,excerpt,seo_description,cover_url,published_at&published=eq.true'),
  rows('page_seo?select=*'),
]);
const st = settingsRows[0] ?? {};
const brand = st.legal_name || 'Blink Buzz Creation';
const siteTitle = st.site_title || 'Blink Buzz Creation | Software, Web & App Development Company in Nepal';
const defDesc = st.footer_tagline || 'A software and digital product company in Kathmandu, Nepal: websites, apps, brands and UI/UX, with research and development built in.';
const homeDesc = st.hero_subtitle || defDesc;
const defImg = st.og_image_url || `${SITE}/og/default.jpg`;
const seoBy = Object.fromEntries(seo.map((r) => [r.path, r]));
const og = (key) => (existsSync(`public/og/${key}.jpg`) ? `${SITE}/og/${key}.jpg` : null);
const abs = (u) => (!u ? null : u.startsWith('http') ? u : SITE + (u.startsWith('/') ? u : `/${u}`));
const ORG = { '@type': 'Organization', '@id': `${SITE}/#organization`, name: brand, url: SITE };
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

const pages = [
  {
    path: '/', title: siteTitle, desc: homeDesc, priority: '1.0', img: og('default'),
    ld: [
      { '@context': 'https://schema.org', ...ORG, alternateName: st.company_name || 'BlinkBuzz', description: defDesc, logo: `${SITE}/icon-512.png`, image: `${SITE}/og/default.jpg`, email: st.email || 'info@blinkbuzz.com.np', address: { '@type': 'PostalAddress', addressLocality: 'Kathmandu', addressCountry: 'NP' }, areaServed: ['Nepal', 'Worldwide'], knowsAbout: services.map((x) => x.title) },
      { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: brand, alternateName: st.company_name || 'BlinkBuzz', url: SITE, publisher: { '@id': `${SITE}/#organization` } },
    ],
  },
  { path: '/about', title: `About Us | ${brand}`, desc: `${brand} is a software and digital product company in Kathmandu, started by classmates who kept building together. One team for research, design and development.`, img: og('about'), priority: '0.8', ld: [crumbs([['Home', '/'], ['About', '/about']])] },
  { path: '/services', title: `Services: Web, App, Software & Design in Nepal | ${brand}`, desc: `Web development, mobile apps and software, brand identity, UI/UX design, software testing, SEO and maintenance, with research and development built in. ${brand}, Kathmandu.`, priority: '0.9', img: og('services'), ld: [crumbs([['Home', '/'], ['Services', '/services']])] },
  ...services.map((s) => ({
    path: `/services/${s.slug}`, title: `${s.seo_title || s.title} | ${brand}`, desc: s.seo_description || s.summary, priority: '0.9', img: og(s.slug),
    ld: [
      { '@context': 'https://schema.org', '@type': 'Service', name: s.title, serviceType: s.title, description: s.seo_description || s.summary, areaServed: ['Nepal', 'Worldwide'], provider: ORG, url: `${SITE}/services/${s.slug}` },
      crumbs([['Home', '/'], ['Services', '/services'], [s.title, `/services/${s.slug}`]]),
    ],
  })),
  { path: '/portfolio', title: `Our Work & Case Studies | ${brand}`, desc: `Projects by ${brand}: Prayogya and sample projects that show how we research, design and build.`, img: og('work'), priority: '0.8', ld: [crumbs([['Home', '/'], ['Work', '/portfolio']])] },
  ...projects.map((p) => ({
    path: `/portfolio/${p.slug}`, title: `${p.name}${p.is_sample ? ' (sample project)' : ' case study'} | ${brand}`, desc: p.seo_description || p.summary, img: og(p.slug) || abs(p.image_url), priority: p.is_sample ? '0.4' : '0.7',
    ld: [
      { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.name, description: p.summary, url: `${SITE}/portfolio/${p.slug}`, creator: ORG },
      crumbs([['Home', '/'], ['Work', '/portfolio'], [p.name, `/portfolio/${p.slug}`]]),
    ],
  })),
  ...(posts.length ? [{ path: '/insights', title: `Insights | ${brand}`, desc: `Articles on research, building and design from the ${brand} team.` }] : []),
  ...posts.map((p) => ({ path: `/insights/${p.slug}`, title: `${p.title} | ${brand}`, desc: p.seo_description || p.excerpt, img: abs(p.cover_url), lastmod: p.published_at, type: 'article' })),
  { path: '/contact', title: `Contact Us | ${brand}`, desc: `Contact ${brand} in Kathmandu about a website, app, software or brand project. Email, phone or the contact form; we reply within two working days.`, img: og('contact'), priority: '0.8' },
  { path: '/quote', title: `Get a quote | ${brand}`, desc: `Tell us about your project and get a proposal from ${brand}.`, noindex: true },
  { path: '/careers', title: `Careers and collaboration | ${brand}`, desc: `Work with ${brand}: open roles, internships and partnerships.` , priority: '0.4' },
  { path: '/privacy', title: `Privacy policy | ${brand}`, desc: `How ${brand} handles personal data.`, priority: '0.2' },
  { path: '/terms', title: `Terms of use | ${brand}`, desc: `Terms for using the ${brand} website.`, priority: '0.2' },
];

const shell = readFileSync('dist/index.html', 'utf8');
function render(p) {
  const o = seoBy[p.path] ?? {};
  const title = o.title || p.title;
  const desc = o.description || p.desc || defDesc;
  const img = abs(o.image_url) || p.img || defImg;
  const url = SITE + p.path;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${p.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}" />`,
    `<meta property="og:type" content="${p.type || 'website'}" />`,
    `<meta property="og:site_name" content="${esc(brand)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    ...(img.includes('/og/') ? ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />'] : []),
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    ...(p.ld ?? []).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`),
  ].join('\n    ');
  // a plain-text version of the page for crawlers that don't run JavaScript
  const nos = `<noscript><h1>${esc(title.split(' | ')[0])}</h1><p>${esc(desc)}</p><p><a href="/">Home</a> · <a href="/services">Services</a> · <a href="/portfolio">Work</a> · <a href="/about">About</a> · <a href="/contact">Contact</a></p></noscript>`;
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="(description|robots|twitter:[^"]+)"[^>]*>/g, '')
    .replace(/\s*<meta property="og:[^"]+"[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"></div>\n    ${nos}`);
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
${pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${(p.lastmod ?? today).slice(0, 10)}</lastmod><priority>${p.priority ?? '0.6'}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync('dist/sitemap.xml', sitemap);
console.log(`seo-build: ${pages.length} pages${base ? '' : ' (no Supabase env: service/case-study pages skipped)'}, sitemap.xml, 404.html`);
