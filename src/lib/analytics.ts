/**
 * Google Analytics 4, loaded only after the visitor accepts cookies (FR-16).
 * Events (FR-18): form_submit, quote_request, service_view, outbound_click, plus page views.
 */
type Consent = 'accepted' | 'rejected' | null;
const KEY = 'bb-consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'accepted' || v === 'rejected' ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: 'accepted' | 'rejected') {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent('bb-consent', { detail: v }));
}

let loadedId = '';
export function loadAnalytics(id: string) {
  if (!id || loadedId === id || getConsent() !== 'accepted') return;
  if (!/^G-[A-Z0-9]+$/i.test(id)) return;
  loadedId = id;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false, anonymize_ip: true });
  pageView(location.pathname);
}

export function track(event: string, params: Record<string, unknown> = {}) {
  if (loadedId && window.gtag) window.gtag('event', event, params);
}

export function pageView(path: string) {
  track('page_view', { page_path: path, page_location: location.href, page_title: document.title });
}

/** Records clicks on links that leave the site. */
export function watchOutboundClicks() {
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a || !a.href) return;
    try {
      const u = new URL(a.href);
      if (u.origin !== location.origin && /^https?:$/.test(u.protocol)) track('outbound_click', { link_url: a.href, link_domain: u.hostname });
    } catch {
      /* ignore */
    }
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
