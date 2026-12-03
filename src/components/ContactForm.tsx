import { useState, type FormEvent } from 'react';
import { supabase, supabaseReady } from '../lib/supabase';
import { track } from '../lib/analytics';
import { ConsentLine, useSpamGuard } from './ui';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** General contact form (FR-6), also used for careers interest. Saved first, then emailed. */
export default function ContactForm({ email, kind = 'contact', subjects = [] }: { email: string; kind?: 'contact' | 'careers'; subjects?: string[] }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const guard = useSpamGuard();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (guard.isBot(form)) return setStatus('sent');
    const data = new FormData(form);
    if (!supabaseReady) {
      setStatus('error');
      setError(`The form isn't connected yet. Email us at ${email} instead.`);
      return;
    }
    setStatus('sending');
    const id = crypto.randomUUID();
    const { error } = await supabase.from('messages').insert({
      id,
      kind,
      consent: true,
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      subject: String(data.get('subject') ?? (kind === 'careers' ? 'Careers / collaboration' : '')).trim(),
      body: String(data.get('body') ?? '').trim(),
    });
    if (error) {
      setStatus('error');
      setError(`Your message didn't send. Try again, or email ${email}.`);
      return;
    }
    supabase.functions.invoke('notify', { body: { kind: 'message', id } }).catch(() => {});
    track('form_submit', { form: kind });
    form.reset();
    setStatus('sent');
  }

  if (status === 'sent') {
    return (
      <div className="rounded-[28px] bg-white p-8 sm:p-12" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-citrus">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m5 12 5 5 9-10" /></svg>
        </span>
        <p className="display mt-6 text-3xl font-bold">Message sent.</p>
        <p className="mt-3 text-forest/70">We've emailed you a copy. Expect a reply within two working days.</p>
        <button onClick={() => setStatus('idle')} className="mt-8 text-sm font-semibold underline underline-offset-4">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-5 rounded-[28px] bg-white p-6 sm:p-10" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Your name</span>
          <input name="name" required maxLength={120} autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" className="field" />
        </label>
      </div>
      {kind === 'contact' && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">What is it about?</span>
          <select name="subject" className="field" defaultValue="">
            <option value="">General question</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            <option value="Partnership">Partnership</option>
          </select>
        </label>
      )}
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{kind === 'careers' ? 'Tell us about you and what you do' : 'Message'}</span>
        <textarea name="body" required minLength={2} maxLength={5000} rows={5} className="field resize-y" placeholder={kind === 'careers' ? 'Your skills, what you want to work on, and a link to your work.' : ''} />
      </label>
      {guard.honeypot}
      <ConsentLine />
      {status === 'error' && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}
      <button disabled={status === 'sending'} className="w-full rounded-full bg-citrus px-7 py-4 font-semibold text-forest transition hover:bg-citrus-dark disabled:opacity-60 sm:w-auto">
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
