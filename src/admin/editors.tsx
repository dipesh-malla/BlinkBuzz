import ListEditor from './ListEditor';
import { useSiteContent } from '../lib/content';
import { PILLARS } from '../lib/services';

const MAIN = PILLARS.map((p) => p.slug);

export function ServicesAdmin() {
  const { services } = useSiteContent();
  const name = (slug: string) => services.find((s) => s.slug === slug && !s.parent)?.title ?? slug;
  return (
    <ListEditor
      table="services"
      title="Services"
      hint="Three main services, each with its own pages. A row with “Sits under” empty is a main service; pick a main service to make it one of its pages. Keep a page unpublished until the team has confirmed what it offers."
      titleKey="title"
      badge={(r) => (r.parent ? `Page under ${name(String(r.parent))}` : 'Main service')}
      fields={[
        { key: 'heading-basics', label: 'Basics', type: 'heading' },
        { key: 'title', label: 'Name', type: 'text', required: true },
        { key: 'parent', label: 'Sits under', type: 'select', options: ['', ...MAIN], help: 'Empty = main service (/services/its-address). Pick one = a page at /services/main-service/its-address.' },
        { key: 'slug', label: 'Web address', type: 'text', help: 'The end of the URL. Lowercase words and dashes. Changing it breaks old links to this page.' },
        { key: 'image_url', label: 'Card image', type: 'image' },
        { key: 'summary', label: 'Tagline / one-line summary', type: 'textarea', rows: 2, help: 'Shown on cards, in the menu and at the top of the page. Keep it to two lines.' },
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'items', label: 'What the page covers (short tags on cards)', type: 'list' },
        { key: 'heading-page', label: 'Top of the page and who it is for', type: 'heading' },
        { key: 'headline', label: 'Intro', type: 'textarea', rows: 2, help: 'One or two sentences under the page title.' },
        { key: 'for_whom', label: 'Who it is for (3–4 points)', type: 'list' },
        { key: 'heading-offer', label: 'What we do, how we work, what you receive', type: 'heading' },
        { key: 'offerings', label: 'What we do (4–6 items)', type: 'rows', cols: [{ key: 'title', label: 'Item' }, { key: 'text', label: 'One line', wide: true }] },
        { key: 'process', label: 'How we work (steps)', type: 'rows', cols: [{ key: 'name', label: 'Step' }, { key: 'text', label: 'What happens', wide: true }] },
        { key: 'timeline', label: 'Typical timeline', type: 'text', help: 'e.g. “Most studies take 2–6 weeks.” Hidden everywhere if timelines are switched off in Settings.' },
        { key: 'deliverables', label: 'What the client receives', type: 'list', help: 'On Research and Development pages these show as icon cards.' },
        { key: 'technology', label: 'Tools we use (optional)', type: 'list', help: 'Only list what the team really uses.' },
        { key: 'trust', label: 'Our promise', type: 'list' },
        { key: 'gallery', label: 'Samples (optional)', type: 'gallery', help: 'Past work shown as a grid that opens larger on click. Only with the client’s permission.' },
        { key: 'heading-faq', label: 'Questions', type: 'heading' },
        { key: 'faqs', label: 'Questions people ask', type: 'rows', cols: [{ key: 'q', label: 'Question', wide: true }, { key: 'a', label: 'Answer', wide: true }] },
        { key: 'related', label: 'One line shown beside “What we do”', type: 'textarea', rows: 2 },
        { key: 'heading-routing', label: 'Routing and search', type: 'heading' },
        { key: 'lead_email', label: 'Service lead email', type: 'email', help: 'Quote requests for this service go here too (the main inbox stays in copy).' },
        { key: 'seo_title', label: 'Search title', type: 'text' },
        { key: 'seo_description', label: 'Search description', type: 'textarea', rows: 2 },
      ]}
      blank={{ title: 'New page', slug: 'new-page', grp: 'sub', parent: MAIN[0], summary: '', icon: 'spark', published: false }}
    />
  );
}

export function EventsAdmin() {
  return (
    <ListEditor
      table="events"
      title="Events"
      hint="Events show on the home page as a card that opens the event website in a new tab. The Upcoming or Past label is set from the date. Up to three show, next event first. Tracking tags (utm_source=blinkbuzz) are added to the link for you."
      titleKey="title"
      badge={(r) => (!r.starts_on ? null : String(r.ends_on || r.starts_on) >= new Date().toISOString().slice(0, 10) ? 'Upcoming' : 'Past')}
      fields={[
        { key: 'title', label: 'Event name', type: 'text', required: true },
        { key: 'starts_on', label: 'Date', type: 'date' },
        { key: 'ends_on', label: 'End date (if more than one day)', type: 'date' },
        { key: 'place', label: 'Place', type: 'text', help: 'e.g. Kathmandu' },
        { key: 'description', label: 'One-line description', type: 'textarea', rows: 2, help: 'At most 25 words.' },
        { key: 'image_url', label: 'Event banner (16:9)', type: 'image' },
        { key: 'url', label: 'Event website', type: 'url' },
        { key: 'button_label', label: 'Button text', type: 'text' },
      ]}
      blank={{ title: 'New event', place: '', description: '', url: '', button_label: 'Visit event website', published: false }}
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
        { key: 'slug', label: 'Web address', type: 'text', help: '/work/your-text' },
        { key: 'tagline', label: 'One line', type: 'text' },
        { key: 'is_sample', label: 'Sample project (not a named client)', type: 'checkbox' },
        { key: 'client', label: 'Client', type: 'text' },
        { key: 'year', label: 'Year', type: 'text' },
        { key: 'service_slugs', label: 'Services used', type: 'multi', options: services.map((s) => ({ value: s.slug, label: s.parent ? `· ${s.title}` : s.title })) },
        { key: 'summary', label: 'One-line summary (on cards)', type: 'textarea', rows: 2 },
        { key: 'heading-snap', label: 'Snapshot (leave any row empty to hide it)', type: 'heading' },
        { key: 'industry', label: 'Client industry', type: 'text' },
        { key: 'team', label: 'Team', type: 'text', help: 'e.g. 1 designer, 2 developers' },
        { key: 'duration', label: 'Duration', type: 'text', help: 'e.g. 10 weeks' },
        { key: 'tools', label: 'Tools', type: 'list' },
        { key: 'heading-story', label: 'The story', type: 'heading' },
        { key: 'problem', label: 'The challenge (80–120 words)', type: 'textarea' },
        { key: 'approach', label: 'What we did (short intro)', type: 'textarea' },
        { key: 'steps', label: 'What we did, step by step (3–4)', type: 'rows', cols: [{ key: 'title', label: 'Step' }, { key: 'text', label: 'What happened', wide: true }, { key: 'image', label: 'Image link (optional)', wide: true }] },
        { key: 'result', label: 'The result (or what launched and when)', type: 'textarea' },
        { key: 'metrics', label: 'Results in numbers (only figures the client agreed to share)', type: 'rows', cols: [{ key: 'value', label: 'Number, e.g. 3×' }, { key: 'label', label: 'What it measures', wide: true }] },
        { key: 'quote', label: 'Client quote (only with their permission)', type: 'textarea', rows: 2 },
        { key: 'quote_by', label: 'Quote by (name and role)', type: 'text' },
        { key: 'heading-media', label: 'Images and links', type: 'heading' },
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
