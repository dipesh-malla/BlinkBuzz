/** Homepage copy that isn't stored in Supabase. Edit here and redeploy. */

export const disciplines = ['Design', 'Development', 'Branding', 'Digital growth'];

export type Audience = {
  key: string;
  name: string;
  line: string;
  detail: string;
  services: string[]; // service titles, matched against Supabase
};

export const audiences: Audience[] = [
  {
    key: 'individuals',
    name: 'Individuals',
    line: 'A personal site, a portfolio, or the idea you keep thinking about.',
    detail: 'We help freelancers, creators and professionals look credible online and build the side project that finally ships.',
    services: ['Web Development', 'Graphic & Brand Identity Design', 'SEO & Website Optimization'],
  },
  {
    key: 'startups',
    name: 'Startups',
    line: 'From brand and MVP to a product you can put in front of investors.',
    detail: 'Name, identity, a first version that works and the testing to trust it on launch day.',
    services: ['Graphic & Brand Identity Design', 'UI/UX & Product Design', 'Software & Mobile App Development', 'Software Testing & Quality Assurance'],
  },
  {
    key: 'businesses',
    name: 'Businesses',
    line: 'Websites, internal software and the search visibility to grow.',
    detail: 'Replace spreadsheets with software, refresh a dated website, or get found by the customers already searching for you.',
    services: ['Web Development', 'Software & Mobile App Development', 'SEO & Website Optimization', 'Website Maintenance & Technical Support'],
  },
  {
    key: 'organizations',
    name: 'Organizations',
    line: 'Custom platforms, quality assurance and support that lasts.',
    detail: 'Schools, NGOs and institutions get portals and systems built carefully, tested properly and looked after after launch.',
    services: ['Software & Mobile App Development', 'Software Testing & Quality Assurance', 'Website Maintenance & Technical Support'],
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
