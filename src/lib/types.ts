export type Stat = { value: string; label: string };
export type Socials = { facebook?: string; instagram?: string; linkedin?: string; [k: string]: string | undefined };
export type NamedText = { name: string; text: string };

export type Settings = {
  id: number;
  company_name: string;
  legal_name: string;
  hero_kicker: string;
  hero_title: string;
  hero_highlight: string;
  hero_subtitle: string;
  about_title: string;
  about_body: string;
  mission: string;
  email: string;
  phone: string;
  address: string;
  socials: Socials;
  stats: Stat[];
  hero_image_url: string | null;
  logo_url: string | null;
  logo_dark_url: string | null;
  icon_url: string | null;
  logo_has_name: boolean;
  wordmark_left: string;
  wordmark_right: string;
  site_title: string;
  footer_tagline: string;
  story_title: string;
  story_body: string;
  values_list: NamedText[];
  privacy_body: string;
  terms_body: string;
  careers_body: string;
  careers_open: boolean;
  ga_id: string;
  scheduling_url: string;
  whatsapp: string;
  show_timelines: boolean;
  og_image_url: string | null;
};

export type Service = {
  id: string;
  slug: string;
  /** 'pillar' = one of the three main services; 'sub' = a page under one of them. Older rows used core/specialist/rd. */
  grp: 'pillar' | 'sub' | 'core' | 'specialist' | 'rd';
  /** slug of the main service this page sits under, or null for a main service */
  parent: string | null;
  gallery: string[];
  image_url?: string | null;
  title: string;
  summary: string;
  headline: string;
  icon: string;
  items: string[];
  for_whom: string[];
  offerings: { title: string; text: string }[];
  process: NamedText[];
  process_loop: boolean;
  timeline: string;
  deliverables: string[];
  engagement: { name: string; text: string; when: string }[];
  technology: string[];
  trust: string[];
  faqs: { q: string; a: string }[];
  related: string;
  related_slugs: string[];
  lead_email?: string;
  seo_title: string;
  seo_description: string;
  sort_order: number;
  published: boolean;
};

export type Project = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  client: string;
  is_sample: boolean;
  service_slugs: string[];
  problem: string;
  approach: string;
  result: string;
  metrics: { value: string; label: string }[];
  gallery: string[];
  year: string;
  url: string | null;
  image_url: string | null;
  status: 'live' | 'upcoming' | 'past';
  industry: string;
  team: string;
  duration: string;
  tools: string[];
  steps: { title: string; text: string; image?: string }[];
  quote: string;
  quote_by: string;
  featured: boolean;
  sort_order: number;
  published: boolean;
  seo_description: string;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  category: 'Research' | 'Business intelligence' | 'Product building' | 'Design';
  author: string;
  published: boolean;
  published_at: string | null;
  seo_description: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  linkedin_url: string | null;
  is_founder: boolean;
  sort_order: number;
  published: boolean;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  kind: 'contact' | 'careers' | 'rnd';
  handled: boolean;
  created_at: string;
  notified_at: string | null;
  consent: boolean;
  phone: string;
  company: string;
  role: string;
  location: string;
  service: string;
  budget: string;
  start_when: string;
  source_page: string;
  status: 'new' | 'replied' | 'archived';
  note: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  email: string;
  photo_url: string | null;
  project_slug: string | null;
  featured: boolean;
  published: boolean;
  is_example: boolean;
  source: 'admin' | 'submitted';
  sort_order: number;
  created_at: string;
};

export type Faq = {
  id: string;
  category: string;
  question: string;
  answer: string;
  links: string[];
  sort_order: number;
  on_home: boolean;
  published: boolean;
};

export type Quote = {
  id: string;
  service: string;
  summary: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'new' | 'contacted' | 'proposal' | 'won' | 'lost';
  created_at: string;
};

export type PageSeo = { path: string; title: string; description: string; image_url: string | null };

export type SiteEvent = {
  id: string;
  title: string;
  starts_on: string | null;
  ends_on: string | null;
  place: string;
  description: string;
  image_url: string | null;
  url: string;
  button_label: string;
  published: boolean;
  sort_order: number;
};
