import type { ReactNode } from 'react';

/**
 * Scales a big raster image down in the browser (keeps transparency, saves as WebP),
 * so a 2 MB logo becomes a few dozen KB. SVG, GIF and small files are left alone.
 */
export async function shrinkImage(file: File, max = 800): Promise<File> {
  if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 300_000) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/webp', 0.9));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' });
  } catch {
    return file;
  }
}

/** Small status pill: Live / Unsaved / On / Needs setup. */
export function Pill({ tone, children }: { tone: 'on' | 'off' | 'warn'; children: ReactNode }) {
  const cls = tone === 'on' ? 'bg-forest text-ivory' : tone === 'warn' ? 'bg-citrus/20 text-citrus-dark' : 'bg-sage text-moss';
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

/** A real on/off switch with a title and one-line hint. */
export function Toggle({ on, onChange, title, hint, disabled }: { on: boolean; onChange: (v: boolean) => void; title: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex items-center justify-between gap-5 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{title}</span>
        {hint && <span className="mt-0.5 block text-[13px] leading-snug text-moss">{hint}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={on} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span aria-hidden className="h-7 w-12 rounded-full bg-sage-2 transition-colors peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-citrus" />
        <span aria-hidden className="pointer-events-none absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5 peer-checked:bg-citrus" />
      </span>
    </label>
  );
}

export function Card({ title, pill, action, children, note }: { title: string; pill?: ReactNode; action?: ReactNode; children: ReactNode; note?: string }) {
  return (
    <section className="rounded-3xl bg-white shadow-sm ring-1 ring-forest/5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/5 px-6 py-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          {pill}
        </div>
        {action}
      </header>
      <div className="p-6">
        {note && <p className="-mt-1 mb-5 text-sm text-moss">{note}</p>}
        {children}
      </div>
    </section>
  );
}

/** Reads the JSON reason out of a non-2xx edge function reply. */
export async function fnError(data: unknown, error: unknown): Promise<string> {
  const d = data as { reason?: string; detail?: string } | null;
  let reason = d?.reason;
  let detail = d?.detail;
  if (!reason && error && typeof error === 'object' && 'context' in error) {
    try {
      const j = await (error as { context: Response }).context.json();
      reason = j.reason;
      detail = j.detail;
    } catch {
      /* not JSON */
    }
  }
  const msg = reason ?? (error as Error | null)?.message ?? 'Something went wrong.';
  return detail ? `${msg} (${String(detail).slice(0, 180)})` : msg;
}
