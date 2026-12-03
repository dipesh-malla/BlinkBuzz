import { useSiteContent } from '../lib/content';

type Props = { tone?: 'dark' | 'light'; className?: string };

/**
 * The BlinkBuzz logo. Uses the logo image and wordmark set in Admin → Site → Brand;
 * falls back to the built-in "B" mark with an orange dot.
 * tone="dark" is for dark backgrounds, tone="light" for light ones.
 */
export default function Logo({ tone = 'dark', className = '' }: Props) {
  const { settings: s } = useSiteContent();
  const ink = tone === 'dark' ? '#F5F3EC' : '#14251D';
  const img = tone === 'dark' ? s.logo_dark_url || s.logo_url : s.logo_url;
  const hideName = !!img && s.logo_has_name;
  const left = hideName ? '' : s.wordmark_left?.trim();
  const right = hideName ? '' : s.wordmark_right?.trim();

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {img ? (
        <img src={img} alt="" className={`w-auto object-contain ${hideName ? 'h-10 max-w-[200px]' : 'h-9 max-w-[120px]'}`} />
      ) : (
        <svg viewBox="0 0 24 30" className="h-8 w-auto" aria-hidden="true" fill="none">
          <rect x="3.6" y="0" width="4.8" height="16" fill={ink} />
          <path d="M6 2.4H11.4C15.3 2.4 17.6 4.8 17.6 7.7C17.6 10.6 15.6 12.8 12.6 12.8" stroke={ink} strokeWidth="4.8" />
          <circle cx="13" cy="19.8" r="7" stroke={ink} strokeWidth="4.8" />
          <circle cx="13" cy="19.8" r="2.2" fill="#F28A3D" />
        </svg>
      )}
      {(left || right) && (
        <span className="font-display text-lg font-bold tracking-[0.14em]">
          {left && <span className="text-citrus">{left}</span>}
          {left && right && ' '}
          {right && <span style={{ color: ink }}>{right}</span>}
        </span>
      )}
      <span className="sr-only">{s.company_name || 'BlinkBuzz'}</span>
    </span>
  );
}
