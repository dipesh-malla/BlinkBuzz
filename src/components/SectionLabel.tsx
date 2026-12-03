export default function SectionLabel({ children, tone = 'light' }: { children: React.ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={`mb-5 inline-flex items-center gap-2.5 font-display text-xs font-semibold uppercase tracking-[0.22em] ${tone === 'dark' ? 'text-sage/80' : 'text-moss'}`}>
      <span className="h-2 w-2 rounded-full bg-citrus" aria-hidden="true" />
      {children}
    </p>
  );
}
