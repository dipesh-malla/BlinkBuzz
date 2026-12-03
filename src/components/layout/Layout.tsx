import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CookieBanner from './CookieBanner';
import { useSiteContent } from '../../lib/content';
import { loadAnalytics, pageView, watchOutboundClicks } from '../../lib/analytics';

export default function Layout() {
  const { settings } = useSiteContent();
  const { pathname, hash } = useLocation();

  // new page: start at the top (or at the #anchor), and count the page view
  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    } else {
      window.scrollTo(0, 0);
    }
    const t = setTimeout(() => pageView(pathname), 50);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  useEffect(() => watchOutboundClicks(), []);

  useEffect(() => {
    loadAnalytics(settings.ga_id);
    const onConsent = () => loadAnalytics(settings.ga_id);
    window.addEventListener('bb-consent', onConsent);
    return () => window.removeEventListener('bb-consent', onConsent);
  }, [settings.ga_id]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <CookieBanner enabled={!!settings.ga_id} />
      {settings.whatsapp && (
        <a
          href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-forest text-ivory shadow-xl transition hover:scale-105"
          aria-label="Chat with us on WhatsApp"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3Z" /></svg>
        </a>
      )}
    </>
  );
}
