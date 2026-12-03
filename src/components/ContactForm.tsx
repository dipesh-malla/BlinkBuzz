import { useState, type FormEvent } from 'react';
import { supabase, supabaseReady } from '../lib/supabase';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    // Honeypot: bots fill hidden fields, people don't.
    if (data.get('company')) return;
    if (!supabaseReady) {
      setStatus('error');
      setError(`The form isn't connected yet. Please email ${email}.`);
      return;
    }
    setStatus('sending');
    const { error } = await supabase.from('messages').insert({
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      subject: String(data.get('subject') ?? '').trim(),
      body: String(data.get('body') ?? '').trim(),
    });
    if (error) {
      setStatus('error');
      setError(`Something went wrong sending that. You can also email ${email}.`);
      return;
    }
    form.reset();
    setStatus('sent');
  }

  if (status === 'sent') {
    return (
      <div className="rounded-3xl bg-ivory p-8 text-night sm:p-10" role="status">
        <p className="font-display text-2xl font-semibold">Thanks — message received.</p>
        <p className="mt-3 text-moss">We'll reply to the email you gave us, usually within a couple of working days.</p>
        <button onClick={() => setStatus('idle')} className="mt-6 text-sm font-semibold text-citrus-dark underline underline-offset-4">Send another</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl bg-ivory p-6 text-night sm:p-10">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <input name="name" required maxLength={120} autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="email" className="field" />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Subject</span>
        <input name="subject" maxLength={200} placeholder="Partnership, sponsorship, a project idea…" className="field" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Message</span>
        <textarea name="body" required maxLength={5000} rows={5} className="field resize-y" />
      </label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {status === 'error' && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}
      <button disabled={status === 'sending'} className="w-full rounded-full bg-citrus px-6 py-3.5 font-semibold text-night transition hover:bg-citrus-dark disabled:opacity-60 sm:w-auto">
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
