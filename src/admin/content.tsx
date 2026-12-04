import ListEditor from './ListEditor';
import { useSiteContent } from '../lib/content';

/** Testimonials: written here or sent in by clients; only approved ones go on the site. */
export function TestimonialsAdmin() {
  const { projects } = useSiteContent();
  return (
    <ListEditor
      table="testimonials"
      title="Testimonials"
      hint="Quotes show on the home page once published. The featured one is the big card. Client submissions arrive here as drafts for you to check with the client first. Keep “Example” quotes unpublished; they are placeholders."
      titleKey="name"
      badge={(r) => (r.source === 'submitted' && !r.published ? 'Sent by a client · waiting' : r.is_example ? 'Example' : r.featured ? 'Featured' : null)}
      fields={[
        { key: 'quote', label: 'Quote', type: 'textarea', rows: 3, required: true },
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'role', label: 'Role and company', type: 'text', help: 'e.g. Founder, Himalaya Care' },
        { key: 'photo_url', label: 'Photo (optional)', type: 'image' },
        { key: 'project_slug', label: 'Linked project', type: 'select', options: ['', ...projects.map((p) => p.slug)], help: 'Shows a “View case study” link on the featured quote.' },
        { key: 'featured', label: 'Featured (the big card)', type: 'checkbox' },
        { key: 'is_example', label: 'This is an example, not a real client', type: 'checkbox' },
        { key: 'email', label: 'Client email (never shown)', type: 'email' },
      ]}
      blank={{ quote: 'What the client said, in their words.', name: 'Client name', role: '', published: false, source: 'admin' }}
    />
  );
}

export function FaqsAdmin() {
  const { services } = useSiteContent();
  return (
    <ListEditor
      table="faqs"
      title="FAQs"
      hint="Questions on the home page FAQ. Visitors can filter by topic. Turn off “Show on the home page” to keep a question only in its topic."
      titleKey="question"
      badge={(r) => String(r.category ?? '')}
      fields={[
        { key: 'question', label: 'Question', type: 'text', required: true },
        { key: 'answer', label: 'Answer', type: 'textarea', rows: 4 },
        { key: 'category', label: 'Topic', type: 'select', options: ['General', 'Pricing and timelines', 'How we work', 'Research & Development', 'Support after launch'] },
        { key: 'links', label: 'Link to services', type: 'multi', options: services.map((s) => ({ value: s.slug, label: s.title })) },
        { key: 'on_home', label: 'Show on the home page', type: 'checkbox' },
      ]}
      blank={{ question: 'New question?', answer: '', category: 'General', on_home: true, published: false }}
    />
  );
}
