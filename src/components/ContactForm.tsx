import { useEffect, useRef, useState, type FormEvent } from 'react';
import { supabase, supabaseReady } from '../lib/supabase';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm({ email, services = [] }: { email: string; services?: string[] }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const subjectRef = useRef<HTMLSelectElement>(null);

  // Links marked data-subject (service cards, audience panels) pre-select the topic.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-subject]');
      if (!a || !subjectRef.current) return;
      const want = a.dataset.subject!;
      const sel = subjectRef.current;
      if (![...sel.options].some((o) => o.value === want)) sel.add(new Option(want, want));
      sel.value = want;
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('company_website')) return; // honeypot
    if (!supabaseReady) {
      setStatus('error');
      setError(`The form isn't connected yet. Email us at ${email} instead.`);
      return;
    }
    setStatus('sending');
    const id = crypto.randomUUID();
    const { error } = await supabase.from('messages').insert({
      id,
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      subject: String(data.get('subject') ?? '').trim(),
      body: String(data.get('body') ?? '').trim(),
    });
    if (error) {
      setStatus('error');
      setError(`Your message didn't send. Try again, or email ${email}.`);
      return;
    }
    // email the team; the message is already saved, so a mail hiccup doesn't lose it
    supabase.functions.invoke('notify', { body: { kind: 'message', id } }).catch(() => {});
    form.reset();
    setStatus('sent');
  }

  if (status === 'sent') {
    return (
      <div className="rounded-[28px] bg-ivory p-8 text-forest sm:p-12" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-citrus">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m5 12 5 5 9-10" /></svg>
        </span>
        <p className="display mt-6 text-3xl font-bold">Message sent.</p>
        <p className="mt-3 text-forest/70">We'll reply to the email you gave us within two working days.</p>
        <button onClick={() => setStatus('idle')} className="mt-8 text-sm font-semibold underline underline-offset-4">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-[28px] bg-ivory p-6 text-forest sm:p-10">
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
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">What do you need help with?</span>
        <select ref={subjectRef} name="subject" className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 12 12%22><path d=%22M2.5 4.5 6 8l3.5-3.5%22 fill=%22none%22 stroke=%22%2314251D%22 stroke-width=%221.6%22/></svg>')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10" defaultValue="">
          <option value="">Not sure yet</option>
          {services.map((s) => <option key={s} value={s}>{s}</option>)}
          <option value="Partnership or sponsorship">Partnership or sponsorship</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Tell us about the project</span>
        <textarea name="body" required maxLength={5000} rows={5} placeholder="What you want to build, who it's for, and any deadline." className="field resize-y" />
      </label>
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {status === 'error' && <p className="text-sm font-medium text-red-700" role="alert">{error}</p>}
      <button disabled={status === 'sending'} className="w-full rounded-full bg-citrus px-7 py-4 font-semibold text-forest transition hover:bg-citrus-dark disabled:opacity-60 sm:w-auto">
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
