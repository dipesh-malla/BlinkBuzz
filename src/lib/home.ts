/**
 * Home page sections: the list of section kinds, their default text, and the fields the admin
 * can edit. A section row in Supabase (home_sections) only stores what differs from these defaults,
 * so new fields show up with sensible text without a migration.
 */

export type SectionKind = 'hero' | 'services' | 'events' | 'ambition' | 'work' | 'rnd' | 'process' | 'testimonials' | 'story' | 'insights' | 'faq' | 'contact';

export type HomeSection = {
  key: string;
  kind: SectionKind;
  position: number;
  visible: boolean;
  removed_at: string | null;
  content: Record<string, unknown>;
};

export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'image' | 'link'; hint?: string }
  | { key: string; label: string; type: 'toggle'; hint?: string }
  | { key: string; label: string; type: 'services'; hint?: string }
  | { key: string; label: string; type: 'list'; hint?: string; item: string; fields: Field[]; max?: number };

export type Audience = { title: string; short: string; image: string; heading: string; text: string; services: string[]; steps: { title: string; text: string }[] };
export type Step = { title: string; text: string };

export const SECTION_META: Record<SectionKind, { name: string; describe: (c: Record<string, any>) => string }> = {
  hero: { name: 'Hero', describe: (c) => `${c.title_1} ${c.title_2} ${c.title_3}`.trim() },
  services: { name: 'Services', describe: () => 'The three service cards from Services' },
  events: { name: 'Events', describe: () => 'Up to 3 events from Events, next one first' },
  ambition: { name: 'Built around your ambition', describe: (c) => `${(c.audiences ?? []).length} audiences` },
  work: { name: 'Our work', describe: (c) => `Up to ${c.limit ?? 3} featured projects` },
  rnd: { name: 'Research & Development', describe: (c) => c.title_1 },
  process: { name: 'Process', describe: (c) => `${(c.steps ?? []).length} steps` },
  testimonials: { name: 'Testimonials', describe: () => 'Approved quotes from Testimonials' },
  story: { name: 'Our story', describe: (c) => `${(c.chapters ?? []).length} chapters` },
  insights: { name: 'Insights', describe: () => 'Latest 3 published articles' },
  faq: { name: 'FAQ', describe: () => 'Questions marked “Show on home page”' },
  contact: { name: 'Contact form', describe: () => 'Sends to the inbox and by email' },
};

export const DEFAULTS: Record<SectionKind, Record<string, any>> = {
  hero: {
    eyebrow: 'Digital design • Development • Growth',
    title_1: 'Think Digital.',
    title_2: 'Build',
    title_3: 'Beyond.',
    lead: 'We turn ideas into impactful digital experiences through creative design, powerful software and thoughtful technology.',
    cta_label: 'Start a Project',
    cta_link: '/contact',
    cta2_label: 'Explore Our Services',
    cta2_link: '/services',
    facts: [{ text: 'Product and Software Development' }, { text: 'Product Design' }, { text: 'Research and Development' }],
    note_title: 'Creative Ideas. Real Impact.',
    note_text: 'Research · Build · Design',
    screen_title: 'Better Together.',
  },
  services: {
    label: 'Our services',
    title: 'Everything You Need to Move Forward.',
    text: 'Three services from one team: we research what to build, design how it works and build it. Use one, or all three from start to finish.',
    cta_label: 'View all services',
  },
  events: {
    label: 'Events',
    title: 'Events we run.',
    text: 'Hackathons and events organised by Blink Buzz Creation. Each one has its own website with dates, registration and details.',
  },
  ambition: {
    label: 'Solutions',
    title: 'Built around\nyour ambition.',
    lead: "Choose who you are and we'll show where we'd start, which services fit, and what the first month looks like.",
    cta_label: 'Ask for a quote',
    audiences: [
      {
        title: 'Startup founders', short: 'Take an idea through research, build and design with one team.', image: '/img/startups-v2.webp',
        heading: 'Take an idea through research, build and design with one team.',
        text: 'Check the idea is worth building, ship a first version people can use, and look credible from day one.',
        services: ['research-and-development', 'software-development', 'ui-ux-design', 'graphic-design'],
        steps: [
          { title: 'Week 1 · Feasibility check', text: 'Is it worth building? Who will use it? A clear go, adjust or stop.' },
          { title: 'Weeks 2–3 · Brand and prototype', text: 'A name that looks the part and clickable screens to test with real users.' },
          { title: 'Week 4 · MVP plan', text: 'The smallest version worth launching, with a timeline you can plan around.' },
        ],
      },
      {
        title: 'Businesses and managers', short: 'A research partner, or software that fits how you work.', image: '/img/organizations-v2.webp',
        heading: 'Software and research that fit how your business already works.',
        text: 'Replace spreadsheets and phone calls with tools your team will actually use, and make decisions with real data.',
        services: ['website-development', 'software-development', 'seo-website-optimization', 'maintenance-support'],
        steps: [
          { title: 'Week 1 · Understand the work', text: 'We sit with your team and map what slows them down.' },
          { title: 'Weeks 2–3 · Plan and prototype', text: 'A plan with costs, and screens your staff can try.' },
          { title: 'Week 4 onwards · Build in phases', text: 'Useful parts go live early, so value starts before the end.' },
        ],
      },
      {
        title: 'Product and design leads', short: 'UI/UX support your developers can build from.', image: '/img/individuals-v2.webp',
        heading: 'Design and testing support that slots into your team.',
        text: 'Get research-backed UI/UX, a design system your developers can build from, and testing before every release.',
        services: ['ui-ux-design', 'software-testing-qa', 'research-and-development'],
        steps: [
          { title: 'Week 1 · Audit', text: 'Where users get stuck, measured, not guessed.' },
          { title: 'Weeks 2–3 · Redesign key flows', text: 'Tested with real users and documented for developers.' },
          { title: 'Week 4 · Hand-off and QA', text: 'Components, specs and a test plan for the release.' },
        ],
      },
      {
        title: 'Students and collaborators', short: 'Graduates, freelancers and partner agencies.', image: '/img/prayogya-who-students.webp',
        heading: 'Build with us, learn with us, or partner on bigger work.',
        text: 'We run Prayogya for students, take on freelancers for real projects, and partner with agencies that need extra hands.',
        services: ['research-and-development', 'website-development', 'graphic-design'],
        steps: [
          { title: 'Say hello', text: 'Tell us what you do and what you want to work on.' },
          { title: 'A short conversation', text: 'We look for a project or event that fits.' },
          { title: 'Work together', text: 'Real briefs, real feedback, credit for your work.' },
        ],
      },
    ] as Audience[],
  },
  work: {
    label: 'Our Work',
    title: "Some Things We've\nBrought to Life.",
    text: 'Explore selected projects and see how we turn ideas into engaging digital experiences.',
    cta_label: 'View Our Portfolio',
    limit: 3,
    screen_image: '/img/prayogya-og-image.webp',
    phone_image: '/img/prayogya-who-students.webp',
  },
  rnd: {
    label: 'Research & Development',
    title_1: 'Not sure it will work?',
    title_2: "Let's find out first.",
    lead: 'Before you spend on a full build, we check the idea against real users, real data and real technical limits. Then you decide with evidence.',
    image: '/img/bulb-v2.webp',
    tag1_title: 'Is it worth building?',
    tag1_text: 'Feasibility in weeks, not months',
    tag2_title: 'Prototype first',
    tag2_text: 'Test before you invest',
    items: [
      { title: 'Feasibility studies', text: 'Market, users and technical risk, written up in plain language.' },
      { title: 'Prototypes and proofs of concept', text: "A working slice of the idea to test with people who'd use it." },
      { title: 'Technical research', text: 'AI, data and integrations explored before they go into your product.' },
    ],
    cta_label: 'Get in touch for R&D',
    link_label: 'How our R&D works',
  },
  process: {
    label: 'Our process',
    title: 'From First Thought\nto Final Experience.',
    text: 'A seamless process, designed around your goals.',
    cta_label: '',
    steps: [
      { title: 'Discover', text: 'Understand your needs.' },
      { title: 'Design', text: 'Plan the perfect solution.' },
      { title: 'Develop', text: 'Bring ideas to life.' },
      { title: 'Test', text: 'Ensure quality and performance.' },
      { title: 'Deliver', text: 'Launch with confidence.' },
      { title: 'Evolve', text: 'Keep improving together.' },
    ],
  },
  testimonials: {
    label: 'What clients say',
    title: 'Real people.\nReal impact.',
    show_share: true,
    share_title: 'Worked with us?',
    share_text: "We'd love to hear how it went. Your words only go live once you approve them.",
  },
  story: {
    label: 'Our story',
    hook_1: 'We met in a classroom.',
    hook_2: 'We left with a',
    hook_3: 'company.',
    body_1: "BlinkBuzz didn't start with a business plan. It started with group projects that kept getting bigger: one of us dug into the research, another designed, another built, and we trusted each other to deliver.",
    body_2: 'When people outside class started asking us to build things for them, we made it official. Blink Buzz Creation is the same team, now working for you.',
    image: '/img/prayogya-kathmandu-skyline.webp',
    quote: '“We already worked like a company before we had clients. Now we just have clients.”',
    quote_by: 'The founders, Blink Buzz Creation · Kathmandu',
    chapters: [
      { when: 'The classroom', title: 'Classmates who clicked', text: 'Group assignments turned into late-night builds, and the builds kept getting more ambitious.' },
      { when: 'First work', title: 'Real projects, real deadlines', text: 'Friends, then friends of friends, asked us to build websites, apps and brands.' },
      { when: 'Our own project', title: 'Prayogya', text: 'A hackathon series giving students in Nepal a real industry problem, mentors and a stage.' },
      { when: 'Today', title: 'Blink Buzz Creation', text: 'Research, development and design in one team, for clients in Nepal and abroad.' },
    ],
    cta_label: 'Read our full story',
  },
  insights: {
    label: 'Insights',
    title: 'Ideas, Insights and Digital Knowledge.',
    text: 'Explore our latest articles, tips and industry insights.',
  },
  faq: {
    label: 'FAQ',
    title: 'Questions,\nanswered.',
    lead: 'What people usually ask before working with us. Pick a topic.',
    still_title: 'Still have a question?',
    still_text: 'Send it to us and a real person will answer within two working days.',
  },
  contact: {
    label: 'Contact us',
    title: "Let's make something meaningful.",
    lead: "Tell us what you're planning. A real person reads every message and replies within two working days.",
    steps: [{ text: 'We read your message and ask a few questions if we need to.' }, { text: 'A short call to understand your goals, budget and timeline.' }, { text: 'A written plan and estimate. No obligation.' }],
    form_title: 'Start a conversation',
  },
};

const T = (key: string, label: string, hint?: string): Field => ({ key, label, type: 'text', hint });
const A = (key: string, label: string, hint?: string): Field => ({ key, label, type: 'textarea', hint });

/** What the admin can edit for each kind of section. */
export const FIELDS: Record<SectionKind, Field[]> = {
  hero: [
    T('eyebrow', 'Small line above the heading'),
    T('title_1', 'Heading, first line'), T('title_2', 'Heading, orange word'), T('title_3', 'Heading, after the orange word'),
    A('lead', 'Text under the heading'),
    T('cta_label', 'Main button'), { key: 'cta_link', label: 'Main button goes to', type: 'link' },
    T('cta2_label', 'Second link'), { key: 'cta2_link', label: 'Second link goes to', type: 'link' },
    { key: 'facts', label: 'Short facts under the buttons', type: 'list', item: 'fact', max: 4, fields: [T('text', 'Fact')] },
    T('note_title', 'Sticky note'), T('note_text', 'Sticky note, small line'), T('screen_title', 'Words on the laptop screen'),
  ],
  services: [T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('text', 'Text'), T('cta_label', 'Link under the cards')],
  events: [T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('text', 'Text')],
  ambition: [
    T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('lead', 'Text beside the heading'), T('cta_label', 'Button in the dark panel'),
    {
      key: 'audiences', label: 'Audience cards', type: 'list', item: 'audience', max: 4,
      fields: [
        T('title', 'Card title'), T('short', 'Card text'), { key: 'image', label: 'Card photo', type: 'image' },
        T('heading', 'Panel heading'), A('text', 'Panel text'), { key: 'services', label: "Where we'd usually start", type: 'services' },
        { key: 'steps', label: 'Your first month', type: 'list', item: 'step', max: 3, fields: [T('title', 'Step'), T('text', 'Detail')] },
      ],
    },
  ],
  work: [
    T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('text', 'Text'), T('cta_label', 'Button'),
    { key: 'screen_image', label: 'Laptop screen image', type: 'image' }, { key: 'phone_image', label: 'Phone screen image', type: 'image' },
  ],
  rnd: [
    T('label', 'Small label'), T('title_1', 'Heading, first line'), T('title_2', 'Heading, orange line'), A('lead', 'Text'),
    { key: 'image', label: 'Photo in the circle', type: 'image' },
    T('tag1_title', 'Floating label 1'), T('tag1_text', 'Floating label 1, small line'), T('tag2_title', 'Floating label 2'), T('tag2_text', 'Floating label 2, small line'),
    { key: 'items', label: 'What R&D covers', type: 'list', item: 'item', max: 3, fields: [T('title', 'Title'), A('text', 'Text')] },
    T('cta_label', 'Button'), T('link_label', 'Second link'),
  ],
  process: [
    T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('text', 'Text'), T('cta_label', 'Button'),
    { key: 'steps', label: 'Steps', type: 'list', item: 'step', max: 6, fields: [T('title', 'Step'), T('text', 'Detail')] },
  ],
  testimonials: [
    T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'),
    { key: 'show_share', label: 'Show “Share your experience” strip', type: 'toggle', hint: 'Lets past clients send a quote for you to approve.' },
    T('share_title', 'Strip title'), T('share_text', 'Strip text'),
  ],
  story: [
    T('label', 'Small label'), T('hook_1', 'Big line 1'), T('hook_2', 'Big line 2 (grey)'), T('hook_3', 'Big line 2, orange end'),
    A('body_1', 'Paragraph 1'), A('body_2', 'Paragraph 2'), { key: 'image', label: 'Wide photo', type: 'image' }, A('quote', 'Quote on the photo'), T('quote_by', 'Quote by'),
    { key: 'chapters', label: 'Timeline', type: 'list', item: 'chapter', max: 6, fields: [T('when', 'When'), T('title', 'Title'), A('text', 'Text')] },
    T('cta_label', 'Button'),
  ],
  insights: [T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('text', 'Text')],
  faq: [T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('lead', 'Text'), T('still_title', '“Still have a question?” title'), A('still_text', '“Still have a question?” text')],
  contact: [
    T('label', 'Small label'), T('title', 'Heading', 'Press Enter in the box for a line break'), A('lead', 'Text'),
    { key: 'steps', label: 'What happens next', type: 'list', item: 'step', max: 4, fields: [T('text', 'Step')] },
    T('form_title', 'Form heading'),
  ],
};

export const DEFAULT_ORDER: SectionKind[] = ['hero', 'services', 'events', 'ambition', 'work', 'rnd', 'process', 'testimonials', 'story', 'insights', 'faq', 'contact'];

export const fallbackSections: HomeSection[] = DEFAULT_ORDER.map((k, i) => ({
  key: k, kind: k, position: i + 1, visible: k !== 'testimonials' && k !== 'insights', removed_at: null, content: {},
}));

/** Section content with defaults filled in. */
export function withDefaults<T extends Record<string, any>>(s: HomeSection): T {
  const d = DEFAULTS[s.kind] ?? {};
  const c = s.content ?? {};
  const out: Record<string, any> = { ...d };
  for (const [k, v] of Object.entries(c)) if (v !== null && v !== undefined && v !== '') out[k] = v;
  return out as T;
}
