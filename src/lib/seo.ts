import { useEffect } from 'react';
import { useSiteContent } from './content';

export const SITE_URL = 'https://www.blinkbuzz.com.np';

type Seo = { title?: string; description?: string; path: string; image?: string | null; jsonLd?: object | object[]; noindex?: boolean };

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
export function useSeo({ title, description, path, image, jsonLd, noindex }: Seo) {
  const { settings, seo } = useSiteContent();
  const override = seo[path];
  const brand = settings.company_name || 'BlinkBuzz';
  const t = override?.title || (title ? `${title} | ${brand}` : settings.site_title);
  const d = override?.description || description || settings.footer_tagline;
  const img = override?.image_url || image || settings.og_image_url || `${SITE_URL}/og-image.png`;
  const ld = JSON.stringify(jsonLd ?? null);

  useEffect(() => {
    document.title = t;
    meta('name', 'description', d);
    meta('property', 'og:title', t);
    meta('property', 'og:description', d);
    meta('property', 'og:url', SITE_URL + path);
    meta('property', 'og:image', img);
    meta('name', 'twitter:card', 'summary_large_image');
    meta('name', 'robots', noindex ? 'noindex' : 'index, follow');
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
  }, [t, d, img, path, ld, noindex]);
}
