export type Stat = { value: string; label: string };
export type Socials = { facebook?: string; instagram?: string; linkedin?: string; [k: string]: string | undefined };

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
  wordmark_left: string;
  wordmark_right: string;
  site_title: string;
  footer_tagline: string;
};

export type Service = {
  id: string;
  title: string;
  summary: string;
  icon: string;
  items: string[];
  sort_order: number;
  published: boolean;
};

export type Project = {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  url: string | null;
  image_url: string | null;
  status: 'live' | 'upcoming' | 'past';
  featured: boolean;
  sort_order: number;
  published: boolean;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  linkedin_url: string | null;
  sort_order: number;
  published: boolean;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  handled: boolean;
  created_at: string;
};
