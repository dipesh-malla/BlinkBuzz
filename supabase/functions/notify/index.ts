// Emails new contact-form messages to the address set in Admin → Email.
//
//   { kind: 'message', id }   a visitor sent the contact form → mails email_settings.notify_email
//   { kind: 'quote', id }     a quote request → mails the service lead (email_settings.routing[slug]
//                             or services.lead_email), else notify_email; acknowledges the visitor
//   { kind: 'test' }          admin test email (admins only)
//   { kind: 'check' }         is email switched on? (admins only)
//   { kind: 'set_password', password }  save / clear the Gmail app password (admins only)
//
// Public calls only act on a message created in the last 15 minutes that hasn't been
// mailed yet, and only ever mail the admin's own address, so the endpoint can't be
// used to send mail to anyone else.
//
// The Gmail app password is entered in Admin → Settings and kept in public.smtp_secret,
// a table nobody but this function (service role) can read. An SMTP_PASSWORD secret in
// Supabase → Edge Functions → Secrets, if set, takes priority. RESEND_API_KEY is an optional fallback.
import { createClient } from 'npm:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6.9.16';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const SITE = 'https://www.blinkbuzz.com.np';
const ENV_PASSWORD = (Deno.env.get('SMTP_PASSWORD') ?? '').replace(/\s+/g, '');
let SMTP_PASSWORD = ENV_PASSWORD;
const RESEND = Deno.env.get('RESEND_API_KEY') ?? '';

type Cfg = { notify_email: string; smtp_user: string; from_email: string; sender_name: string; auto_reply: boolean; routing?: Record<string, string> };

const wrap = (title: string, body: string, foot: string) =>
  `<div style="font-family:system-ui,-apple-system,sans-serif;color:#14251D;max-width:620px"><h2 style="margin:0 0 14px">${esc(title)}</h2>${body}<p style="color:#68756C;margin-top:22px;font-size:13px">${foot}</p></div>`;
const tbl = (rows: [string, unknown][]) =>
  `<table style="border-collapse:collapse">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#68756C;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join('')}</table>`;
const recipients = (s: string) => s.split(/[,;\s]+/).filter((x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)).slice(0, 5);

async function send(cfg: Cfg, to: string[], subject: string, html: string, replyTo?: string) {
  const name = (cfg.sender_name || 'BlinkBuzz').replace(/[<>"]/g, '');
  if (SMTP_PASSWORD && cfg.smtp_user) {
    try {
      const t = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: cfg.smtp_user, pass: SMTP_PASSWORD } });
      await t.sendMail({ from: `"${name}" <${cfg.from_email || cfg.smtp_user}>`, to: to.join(', '), subject, html, ...(replyTo ? { replyTo } : {}) });
      return { ok: true, detail: '' };
    } catch (e) {
      return { ok: false, detail: `Gmail: ${(e as Error).message}` };
    }
  }
  if (!RESEND) return { ok: false, detail: 'No email service set up.' };
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `${name} <onboarding@resend.dev>`, to, subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  return { ok: res.ok, detail: res.ok ? '' : await res.text() };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ ok: false, reason: 'method' }, 405);
  let body: { kind?: string; id?: string; password?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* empty */
  }

  const url = Deno.env.get('SUPABASE_URL')!;
  const db = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfgRow } = await db.from('email_settings').select('*').eq('id', 1).maybeSingle();
  const cfg = (cfgRow ?? { notify_email: '', smtp_user: '', from_email: '', sender_name: 'BlinkBuzz', auto_reply: false }) as Cfg;
  SMTP_PASSWORD = ENV_PASSWORD; // read fresh each request, so a change in the admin applies at once
  if (!SMTP_PASSWORD) {
    const { data: sec } = await db.from('smtp_secret').select('password').eq('id', 1).maybeSingle();
    SMTP_PASSWORD = String(sec?.password ?? '').replace(/\s+/g, '');
  }
  const gmail = !!SMTP_PASSWORD && !!cfg.smtp_user;

  // admin-only actions
  if (body.kind === 'test' || body.kind === 'check' || body.kind === 'set_password') {
    const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: isAdmin } = await asUser.rpc('am_i_admin');
    if (!isAdmin) return json({ ok: false, reason: 'Only admins can do this.' }, 403);
    if (body.kind === 'set_password') {
      const pw = String((body as { password?: string }).password ?? '').replace(/\s+/g, '');
      if (!pw) {
        await db.from('smtp_secret').delete().eq('id', 1);
        return json({ ok: true, passwordSet: !!ENV_PASSWORD });
      }
      if (!/^[a-zA-Z]{16}$/.test(pw)) return json({ ok: false, reason: 'A Gmail app password is 16 letters (spaces are fine). Your normal Gmail password won’t work.' });
      const { error } = await db.from('smtp_secret').upsert({ id: 1, password: pw, updated_at: new Date().toISOString() });
      return error ? json({ ok: false, reason: error.message }, 500) : json({ ok: true, passwordSet: true });
    }
    if (body.kind === 'check') return json({ ok: true, gmail, resend: !!RESEND, passwordSet: !!SMTP_PASSWORD, configured: gmail || !!RESEND });
    const to = recipients(cfg.notify_email);
    if (!to.length) return json({ ok: false, reason: 'Save a "Send messages to" address first.' });
    if (!gmail && !RESEND) return json({ ok: false, reason: 'Email isn’t switched on yet: save the Gmail app password in Admin → Settings.' });
    const r = await send(cfg, to, `${cfg.sender_name || 'BlinkBuzz'} test email`, wrap('It works.', '<p>This is a test from the BlinkBuzz website admin. New contact-form messages will arrive at this address.</p>', SITE));
    return json(r.ok ? { ok: true, to } : { ok: false, reason: 'The email was refused.', detail: r.detail }, r.ok ? 200 : 502);
  }

  if (body.kind !== 'message' && body.kind !== 'quote') return json({ ok: false, reason: 'unknown kind' }, 400);
  const id = String(body.id ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ ok: false, reason: 'bad id' }, 400);
  if (!gmail && !RESEND) return json({ ok: false, reason: 'email not configured' });

  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const table = body.kind === 'quote' ? 'quotes' : 'messages';
  // claim the row first, so two calls never send twice
  const { data: claimed } = await db.from(table).update({ notified_at: new Date().toISOString() }).eq('id', id).is('notified_at', null).gte('created_at', since).select('*');
  const m = claimed?.[0];
  if (!m) return json({ ok: false, reason: 'nothing to send' });
  const first = String(m.name).split(' ')[0];

  let to = recipients(cfg.notify_email);
  let subject: string;
  let html: string;
  if (body.kind === 'quote') {
    // route to the lead for that service line, keeping the main inbox in copy
    const { data: svc } = await db.from('services').select('slug, lead_email').eq('title', m.service).maybeSingle();
    const lead = recipients(String((svc && (cfg.routing?.[svc.slug] || svc.lead_email)) || ''));
    to = [...new Set([...lead, ...to])].slice(0, 5);
    subject = `Quote request: ${m.service || 'Not sure yet'} from ${m.name}`;
    html = wrap(
      `New quote request: ${m.service || 'Not sure yet'}`,
      tbl([
        ['Name', m.name],
        ['Email', m.email],
        ['Phone', m.phone],
        ['Company', m.company],
        ['Service', m.service],
        ['Budget', m.budget],
        ['Timeline', m.timeline],
        ['Project', m.summary],
      ]),
      `Reply to this email to answer ${esc(m.name)} directly. All requests: ${SITE}/admin → Quotes`,
    );
  } else {
    subject = `${m.kind === 'careers' ? 'Careers interest' : 'New enquiry'} from ${m.name}${m.subject ? ` (${m.subject})` : ''}`;
    html = wrap(
      m.kind === 'careers' ? 'New careers / collaboration message' : `New message: ${m.subject || 'Website enquiry'}`,
      tbl([
        ['From', m.name],
        ['Email', m.email],
        ['About', m.subject || 'General question'],
        ['Message', m.body],
      ]),
      `Reply to this email to answer ${esc(m.name)} directly. All messages: ${SITE}/admin`,
    );
  }
  if (!to.length) return json({ ok: false, reason: 'no notify email set' });

  const s = await send(cfg, to, subject, html, m.email);
  if (!s.ok) {
    await db.from(table).update({ notified_at: null }).eq('id', id);
    return json({ ok: false, reason: 'send failed', detail: s.detail }, 502);
  }

  // acknowledgement to the visitor (FR-8), from your own address
  let acked = false;
  if (cfg.auto_reply && gmail) {
    const what = body.kind === 'quote' ? `your request for ${esc(m.service || 'a project')}` : 'your message';
    const copy = body.kind === 'quote' ? `${m.service}\n${m.budget} · ${m.timeline}\n\n${m.summary}` : m.body;
    const r = await send(
      cfg,
      [m.email],
      body.kind === 'quote' ? `We've received your quote request, ${first}` : `We've got your message, ${first}`,
      wrap(
        'Thanks for getting in touch.',
        `<p>Hi ${esc(first)},</p><p>We've received ${what} and will reply within two working days, usually with a few questions and a rough plan.</p><p style="color:#68756C;white-space:pre-wrap;border-left:3px solid #F28A3D;padding-left:12px">${esc(copy)}</p><p>If anything changes in the meantime, just reply to this email.</p>`,
        `${esc(cfg.sender_name)} · ${SITE}`,
      ),
      cfg.from_email || cfg.smtp_user,
    );
    acked = r.ok;
  }
  return json({ ok: true, acknowledged: acked });
});
