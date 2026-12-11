import { useEffect } from 'react';
import { useSiteContent } from './content';

export const SITE_URL = 'https://www.blinkbuzz.com.np';

type Seo = { title?: string; description?: string; path: string; image?: string | null; jsonLd?: object | object[]; noindex?: boolean; type?: 'website' | 'article' };

// Branded 1200×630 share images in public/og, one per main page and service.
const OG = new Set(['services', 'product-and-software-development', 'product-design', 'research-and-development', 'website-development', 'software-development', 'mobile-app-development', 'software-testing-qa', 'seo-website-optimization', 'maintenance-support', 'ui-ux-design', 'graphic-design', 'work', 'about', 'contact', 'prayogya']);
export function ogImageFor(path: string): string | null {
  const last = path.split('/').filter(Boolean).pop() ?? '';
  const key = path === '/work' ? 'work' : last;
  return OG.has(key) ? `${SITE_URL}/og/${key}.jpg` : null;
}
const abs = (u: string) => (u.startsWith('http') ? u : SITE_URL + (u.startsWith('/') ? u : `/${u}`));

function meta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/**
 * Sets the page title, description, canonical URL, social preview and structured data.
 * Values saved in Admin → SEO for this path win over the page's defaults (FR-17).
 */
export function useSeo({ title, description, path, image, jsonLd, noindex, type = 'website' }: Seo) {
  const { settings, seo } = useSiteContent();
  const override = seo[path];
  const brand = settings.legal_name || 'Blink Buzz Creation';
  const t = override?.title || (title ? `${title} | ${brand}` : settings.site_title);
  const d = override?.description || description || settings.footer_tagline;
  const img = abs(override?.image_url || ogImageFor(path) || image || settings.og_image_url || `${SITE_URL}/og/default.jpg`);
  const ld = JSON.stringify(jsonLd ?? null);

  useEffect(() => {
    document.title = t;
    meta('name', 'description', d);
    meta('property', 'og:type', type);
    meta('property', 'og:site_name', brand);
    meta('property', 'og:title', t);
    meta('property', 'og:description', d);
    meta('property', 'og:url', SITE_URL + path);
    meta('property', 'og:image', img);
    meta('property', 'og:image:alt', t);
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'twitter:title', t);
    meta('name', 'twitter:description', d);
    meta('name', 'twitter:image', img);
    meta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.rel = 'canonical';
      document.head.appendChild(canon);
    }
    canon.href = SITE_URL + path;
    document.getElementById('page-ld')?.remove();
    if (ld !== 'null') {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'page-ld';
      s.textContent = ld;
      document.head.appendChild(s);
    }
  }, [t, d, img, path, ld, noindex, type, brand]);
}
