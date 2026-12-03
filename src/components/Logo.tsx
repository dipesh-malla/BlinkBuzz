type Props = { tone?: 'dark' | 'light'; className?: string; showWordmark?: boolean };

/** "B" mark with an orange dot + BLINK BUZZ wordmark (BLINK orange, BUZZ ivory or dark). */
export default function Logo({ tone = 'dark', className = '', showWordmark = true }: Props) {
  const ink = tone === 'dark' ? '#F4F2E9' : '#0B1913';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 24 30" className="h-8 w-auto" aria-hidden="true" fill="none">
        <rect x="3.6" y="0" width="4.8" height="16" fill={ink} />
        <path d="M6 2.4H11.4C15.3 2.4 17.6 4.8 17.6 7.7C17.6 10.6 15.6 12.8 12.6 12.8" stroke={ink} strokeWidth="4.8" />
        <circle cx="13" cy="19.8" r="7" stroke={ink} strokeWidth="4.8" />
        <circle cx="13" cy="19.8" r="2.2" fill="#FF851B" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-[0.14em]">
          <span className="text-citrus">BLINK</span> <span style={{ color: ink }}>BUZZ</span>
        </span>
      )}
      <span className="sr-only">BlinkBuzz</span>
    </span>
  );
}
