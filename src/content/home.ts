/** Homepage copy that isn't stored in Supabase. Edit here and redeploy. */

export const disciplines = ['Research', 'Development', 'Design', 'Branding'];

export type Audience = { key: string; name: string; line: string; detail: string; services: string[]; cta: { label: string; to: string } };

/** The document's personas (section 5), each pointed at the services that fit them. */
export const audiences: Audience[] = [
  {
    key: 'startups',
    name: 'Startup founders',
    line: 'Take an idea through research, build and design with one team.',
    detail: 'Check the idea is worth building, ship a first version people can use, and look credible from day one.',
    services: ['research-and-development', 'product-development', 'product-design', 'graphic-and-brand-design'],
    cta: { label: 'Ask for a quote', to: '/quote' },
  },
  {
    key: 'companies',
    name: 'Businesses and managers',
    line: 'A research or analytics partner, or software that fits how you work.',
    detail: 'Market research, dashboards from your own data, internal tools, and websites that bring in enquiries.',
    services: ['research-and-development', 'software-and-mobile-apps', 'web-development'],
    cta: { label: 'Request a proposal', to: '/quote' },
  },
  {
    key: 'product',
    name: 'Product and design leads',
    line: 'UI/UX and product design support that developers can build from.',
    detail: 'Research, flows, prototypes and design systems, handed over in files your developers can open.',
    services: ['product-design', 'ui-ux-design'],
    cta: { label: 'See our design work', to: '/portfolio' },
  },
  {
    key: 'people',
    name: 'Students and collaborators',
    line: 'Graduates, freelancers and partner agencies who want to work with us.',
    detail: 'We started as classmates. If you build, research or design and want to join a project, we want to hear from you.',
    services: [],
    cta: { label: 'Careers and collaboration', to: '/careers' },
  },
];

export const process = [
  { name: 'Discover', text: 'Understand your idea, requirements and goals.' },
  { name: 'Design', text: 'Set the right creative and technical direction.' },
  { name: 'Build', text: 'Develop, test and refine the solution.' },
  { name: 'Deliver', text: 'Launch and make everything ready for use.' },
  { name: 'Evolve', text: 'Keep improving and supporting it after launch.' },
];

export const whyPoints = [
  { name: 'Creative thinking', text: 'We start with the problem, not a template.' },
  { name: 'Purposeful development', text: 'Every feature earns its place. Nothing built for show.' },
  { name: 'Quality-focused delivery', text: 'Testing is part of the build, not an afterthought.' },
  { name: 'Long-term collaboration', text: 'We stay on after launch to keep things working and improving.' },
];
