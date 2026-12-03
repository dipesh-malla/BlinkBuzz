import { createClient } from '@supabase/supabase-js';

/** Tolerates secrets pasted as `KEY=value`, with quotes or with stray spaces. */
function clean(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/^[A-Z_]+=/, '')
    .replace(/^['"]|['"]$/g, '')
    .trim();
}

function validUrl(raw: string): string | null {
  if (!raw) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const u = new URL(withScheme);
    return u.origin;
  } catch {
    return null;
  }
}

const url = validUrl(clean(import.meta.env.VITE_SUPABASE_URL));
const key = clean(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const supabaseReady = Boolean(url && key);

if (!supabaseReady) {
  console.warn('[BlinkBuzz] Supabase is not configured (check VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Showing built-in content.');
}

export const supabase = createClient(url ?? 'https://placeholder.supabase.co', key || 'missing', {
  auth: { persistSession: supabaseReady, autoRefreshToken: supabaseReady },
});
