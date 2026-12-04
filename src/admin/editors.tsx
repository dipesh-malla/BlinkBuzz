import ListEditor from './ListEditor';
import { useSiteContent } from '../lib/content';

export function ServicesAdmin() {
  return (
    <ListEditor
      table="services"
      title="Services"
      hint="One page per service, in the order the requirements set out. Core lines show as large cards; specialist services in the row below."
      titleKey="title"
      badge={(r) => (r.grp === 'core' ? 'Service card' : r.grp === 'rd' ? 'R&D feature' : 'Specialist')}
      fields={[
        { key: 'heading-basics', label: 'Basics', type: 'heading' },
        { key: 'title', label: 'Name', type: 'text', required: true },
        { key: 'slug', label: 'Web address', type: 'text', help: 'The end of the URL: /services/your-text. Lowercase words and dashes.' },
        { key: 'grp', label: 'Group', type: 'select', options: ['core', 'rd', 'specialist'], help: 'core = one of the service cards on the home page; rd = Research & Development feature.' },
        { key: 'image_url', label: 'Card image', type: 'image' },
        { key: 'summary', label: 'One-line summary', type: 'textarea', rows: 2, help: 'Shown on cards and the menu.' },
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'items', label: 'Short tags on the card', type: 'list' },
        { key: 'heading-page', label: '1–2. Headline and who it is for', type: 'heading' },
        { key: 'headline', label: 'Outcome headline', type: 'text', help: 'One sentence, the big title on the page.' },
        { key: 'for_whom', label: 'Who it is for (3–4 points)', type: 'list' },
        { key: 'heading-offer', label: '3–5. Offer, process, deliverables', type: 'heading' },
        { key: 'offerings', label: 'What we offer', type: 'rows', cols: [{ key: 'title', label: 'Sub-service' }, { key: 'text', label: 'One line', wide: true }] },
        { key: 'process', label: 'How the work runs', type: 'rows', cols: [{ key: 'name', label: 'Step' }, { key: 'text', label: 'What happens', wide: true }] },
        { key: 'process_loop', label: 'Show the process as a loop (testing feeds back)', type: 'checkbox' },
        { key: 'timeline', label: 'Typical timeline', type: 'text', help: 'e.g. “Most studies take 2–6 weeks.” Hidden everywhere if timelines are switched off in Settings.' },
        { key: 'deliverables', label: 'What the client receives', type: 'list' },
        { key: 'engagement', label: 'Engagement models (optional)', type: 'rows', cols: [{ key: 'name', label: 'Model' }, { key: 'text', label: 'What it is', wide: true }, { key: 'when', label: 'When to choose it', wide: true }] },
        { key: 'technology', label: 'Technology (optional)', type: 'list', help: 'Only list what the team really uses.' },
        { key: 'trust', label: 'Trust points', type: 'list' },
        { key: 'heading-faq', label: '7–8. Questions and related services', type: 'heading' },
        { key: 'faqs', label: 'Questions buyers ask', type: 'rows', cols: [{ key: 'q', label: 'Question', wide: true }, { key: 'a', label: 'Answer', wide: true }] },
        { key: 'related', label: 'How this line connects to the others', type: 'textarea', rows: 2 },
        { key: 'related_slugs', label: 'Related services (web addresses)', type: 'list' },
        { key: 'heading-routing', label: 'Routing and search', type: 'heading' },
        { key: 'lead_email', label: 'Service lead email', type: 'email', help: 'Quote requests for this service go here too (the main inbox stays in copy).' },
        { key: 'seo_title', label: 'Search title', type: 'text' },
        { key: 'seo_description', label: 'Search description', type: 'textarea', rows: 2 },
      ]}
      blank={{ title: 'New service', slug: 'new-service', grp: 'specialist', summary: '', icon: 'spark', published: false }}
    />
  );
}

export function WorkAdmin() {
  const { services } = useSiteContent();
  return (
    <ListEditor
      table="projects"
      title="Work"
      hint="Case studies: problem, approach, result. Only real results in the numbers; mark anything else as a sample project."
      titleKey="name"
      fields={[
        { key: 'name', label: 'Project name', type: 'text', required: true },
        { key: 'slug', label: 'Web address', type: 'text', help: '/portfolio/your-text' },
        { key: 'tagline', label: 'One line', type: 'text' },
        { key: 'is_sample', label: 'Sample project (not a named client)', type: 'checkbox' },
        { key: 'client', label: 'Client', type: 'text' },
        { key: 'year', label: 'Year', type: 'text' },
        { key: 'service_slugs', label: 'Service lines used', type: 'multi', options: services.map((s) => ({ value: s.slug, label: s.title })) },
        { key: 'summary', label: 'Short summary', type: 'textarea', rows: 2 },
        { key: 'problem', label: 'The problem', type: 'textarea' },
        { key: 'approach', label: 'Our approach', type: 'textarea' },
        { key: 'result', label: 'The result', type: 'textarea' },
        { key: 'metrics', label: 'Results in numbers (real only)', type: 'rows', cols: [{ key: 'value', label: 'Number, e.g. 3×' }, { key: 'label', label: 'What it measures', wide: true }] },
        { key: 'image_url', label: 'Cover image', type: 'image' },
        { key: 'gallery', label: 'Screens and photos', type: 'gallery' },
        { key: 'url', label: 'Live link', type: 'url' },
        { key: 'status', label: 'Status', type: 'select', options: ['live', 'upcoming', 'past'] },
        { key: 'featured', label: 'Feature on the home page', type: 'checkbox' },
        { key: 'seo_description', label: 'Search description', type: 'textarea', rows: 2 },
      ]}
      blank={{ name: 'New project', slug: 'new-project', tagline: '', summary: '', status: 'past', featured: false, is_sample: false, published: false }}
    />
  );
}

export function InsightsAdmin() {
  return (
    <ListEditor
      table="posts"
      title="Insights"
      hint="Articles. Write in Markdown: ## for headings, **bold**, - for lists, [text](link). Publishing sets the date if empty."
      titleKey="title"
      order="created_at"
      badge={(r) => String(r.category ?? '')}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Web address', type: 'text', help: '/insights/your-text' },
        { key: 'category', label: 'Category', type: 'select', options: ['Research', 'Business intelligence', 'Product building', 'Design'] },
        { key: 'author', label: 'Author', type: 'text' },
        { key: 'excerpt', label: 'Summary (shown on cards)', type: 'textarea', rows: 2 },
        { key: 'cover_url', label: 'Cover image', type: 'image' },
        { key: 'body', label: 'Article', type: 'markdown' },
        { key: 'published_at', label: 'Publish date', type: 'date' },
        { key: 'seo_description', label: 'Search description', type: 'textarea', rows: 2 },
      ]}
      blank={{ title: 'New article', slug: 'new-article', category: 'Research', excerpt: '', body: '', published: false }}
    />
  );
}

export function TeamAdmin() {
  return (
    <ListEditor
      table="team_members"
      title="Team"
      hint="Founders appear in their own section on About and the home page. Add or remove people any time."
      titleKey="name"
      fields={[
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'role', label: 'Role', type: 'text' },
        { key: 'is_founder', label: 'Founder', type: 'checkbox' },
        { key: 'bio', label: 'Short bio', type: 'textarea' },
        { key: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
        { key: 'photo_url', label: 'Photo', type: 'image', help: 'A real photo, square or portrait.' },
      ]}
      blank={{ name: 'New member', role: '', bio: '', is_founder: false, published: false }}
    />
  );
}
