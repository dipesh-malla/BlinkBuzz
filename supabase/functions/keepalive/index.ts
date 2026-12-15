// Keep-alive: Supabase pauses Free projects after about a week with no activity.
// A daily GitHub Action calls this function. It reads and writes one row in the
// database, which counts as real activity, and reports when it last ran.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type' };

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const started = Date.now();
  const { data: row, error: readErr } = await db.from('heartbeat').select('pinged_at, pings').eq('id', 1).maybeSingle();
  if (readErr) return json({ ok: false, step: 'read', error: readErr.message }, 500);

  const now = new Date().toISOString();
  const pings = (row?.pings ?? 0) + 1;
  const { error: writeErr } = await db.from('heartbeat').upsert({ id: 1, pinged_at: now, pings });
  if (writeErr) return json({ ok: false, step: 'write', error: writeErr.message }, 500);

  return json({ ok: true, at: now, previous: row?.pinged_at ?? null, pings, ms: Date.now() - started });
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

