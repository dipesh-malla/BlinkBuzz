import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsent, setConsent } from '../../lib/analytics';

/** Accept / reject banner (FR-16). Analytics loads only after "Accept". Re-opened from the footer. */
export default function CookieBanner({ enabled }: { enabled: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (enabled && getConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener('bb-cookie-settings', reopen);
    return () => window.removeEventListener('bb-cookie-settings', reopen);
  }, [enabled]);

  if (!open) return null;
  const choose = (v: 'accepted' | 'rejected') => {
    setConsent(v);
    setOpen(false);
  };
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie choices" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-3xl bg-forest p-5 text-ivory shadow-2xl sm:inset-x-auto sm:bottom-5 sm:left-5 sm:p-6">
      <p className="font-display text-lg font-semibold">Cookies, only if you say yes</p>
      <p className="mt-2 text-sm leading-relaxed text-ivory/75">
        We'd like to use analytics cookies to see which pages help visitors. Nothing loads unless you accept. <Link to="/privacy" className="underline">Privacy policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => choose('accepted')} className="rounded-full bg-citrus px-5 py-2.5 text-sm font-semibold text-forest hover:bg-citrus-dark">Accept analytics</button>
        <button onClick={() => choose('rejected')} className="rounded-full border border-ivory/25 px-5 py-2.5 text-sm font-semibold hover:border-ivory/60">Reject</button>
      </div>
    </div>
  );
}
