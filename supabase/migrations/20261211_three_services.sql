-- Three services with sub-pages, events, and fuller case studies.
-- Run AFTER the new site code is live (the code works with both the old and the new data).

-- ===== Part A: new columns and the events table (additive, safe) =====
alter table public.services add column if not exists parent text;
alter table public.services add column if not exists gallery text[] not null default '{}';
alter table public.services drop constraint if exists services_grp_check;
alter table public.services add constraint services_grp_check check (grp = any (array['core','specialist','rd','pillar','sub']));

alter table public.projects add column if not exists industry text not null default '';
alter table public.projects add column if not exists team text not null default '';
alter table public.projects add column if not exists duration text not null default '';
alter table public.projects add column if not exists tools text[] not null default '{}';
alter table public.projects add column if not exists steps jsonb not null default '[]';
alter table public.projects add column if not exists quote text not null default '';
alter table public.projects add column if not exists quote_by text not null default '';

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  starts_on date,
  ends_on date,
  place text not null default '',
  description text not null default '',
  image_url text,
  url text,
  button_label text not null default 'Visit event website',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "events public read" on public.events;
create policy "events public read" on public.events for select using (published or (select private.is_admin()));
drop policy if exists "events admin write" on public.events;
create policy "events admin write" on public.events for all using ((select private.is_admin())) with check ((select private.is_admin()));
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;

alter table public.home_sections drop constraint if exists home_sections_kind_check;
alter table public.home_sections add constraint home_sections_kind_check check (kind = any (array['hero','services','events','ambition','work','rnd','process','testimonials','story','insights','faq','contact']));

-- ===== Part B: content =====

-- 1. Two new main services (Research and Development already exists and keeps its address)
insert into public.services (slug, grp, parent, title, summary, headline, icon, image_url, items, for_whom, offerings, process, deliverables, technology, trust, faqs, related, related_slugs, seo_title, seo_description, sort_order, published)
values
('product-and-software-development', 'pillar', null, 'Product and Software Development',
 'Websites, apps and custom software, built, tested and supported.',
 'We build websites, web apps, mobile apps and custom software. Every project is tested before release and supported after it.',
 'code', '/img/svc-web-v2.webp', '{}', '{}', '[]',
 $j$[{"name":"Plan","text":"Agree the scope, the users and what success looks like."},{"name":"Build","text":"Work in short stages, so you see progress every week."},{"name":"Test","text":"Every release is checked before real users see it."},{"name":"Launch","text":"We handle hosting, app stores, domains and handover."},{"name":"Support","text":"Updates, fixes and improvements after go-live."}]$j$,
 '{}', '{}', '{}', '[]', '', '{}',
 'Product and Software Development in Nepal: Websites, Apps and Custom Software',
 'Websites, web apps, mobile apps and custom software from Blink Buzz Creation in Kathmandu, tested before release and supported after launch.',
 0, true),
('product-design', 'pillar', null, 'Product Design',
 'UI/UX and graphic design for products people enjoy using.',
 'We design the screens people use and the brand they recognise. Our designers work from user research and test ideas before development starts.',
 'pen', '/img/svc-uiux-v2.webp', '{}', '{}', '[]',
 $j$[{"name":"Understand","text":"Learn who the users are and what they are trying to do."},{"name":"Sketch","text":"Explore flows and layouts quickly, on paper and in Figma."},{"name":"Prototype","text":"Clickable screens that feel like the real product."},{"name":"Test","text":"Put the prototype in front of real users and fix what trips them up."},{"name":"Hand over","text":"Finished designs, specs and assets your developers can build from."}]$j$,
 '{}', '{}', '{}', '[]', '', '{}',
 'Product Design in Nepal: UI/UX Design and Brand Identity',
 'UI/UX design and graphic design from Blink Buzz Creation in Kathmandu: user research, prototypes and brand identity for digital products people enjoy using.',
 7, true);

-- 2. Research and Development becomes the third main service
update public.services set
  grp = 'pillar', parent = null, sort_order = 10,
  title = 'Research and Development',
  summary = 'Market, product and technology research before you build.',
  headline = 'We research the market, the product and the technology before you commit to a full build. The result is a clear decision, backed by evidence, on what to build and how.',
  process = $j$[{"name":"Question","text":"Agree exactly what you need to know and the decision it feeds."},{"name":"Research","text":"Talk to users, study the market and test the technology."},{"name":"Findings","text":"What we found, written in plain language with the evidence."},{"name":"Recommendation","text":"A clear go, change or stop, and what to do next."}]$j$,
  related = 'Research usually leads into product design and then development, with the same team carrying what we learned into the build.',
  related_slugs = '{}',
  seo_title = 'Research and Development (R&D) Services in Nepal'
where slug = 'research-and-development';

-- 3. The old service lines become sub-pages, with the names, taglines and coverage from the brief
update public.services set
  grp = 'sub', parent = 'product-and-software-development', slug = 'website-development', sort_order = 1,
  title = 'Website Development',
  summary = 'Modern, fast and scalable web solutions.',
  headline = 'Websites that load fast, work on every phone and are easy for your team to update.',
  items = array['Company websites','E-commerce sites','Landing pages','CMS builds','Speed and mobile layout'],
  for_whom = array['Businesses that need a new website or a redesign','Startups launching a product site','Organisations that want to update their own site without a developer','Teams stuck with a slow or hard-to-update site'],
  offerings = $j$[{"title":"Company websites","text":"Clear, fast sites that explain what you do and bring in enquiries."},{"title":"E-commerce sites","text":"Online shops with payments, stock and order management."},{"title":"Landing pages","text":"Focused pages for a campaign, product or event."},{"title":"CMS builds","text":"Edit pages, posts and images yourself, without a developer."},{"title":"Speed and mobile layout","text":"Pages that load fast and work properly on every phone."},{"title":"Redesigns","text":"A fresh design and better structure for an existing site."}]$j$,
  related = 'Most website projects pair with UI/UX design up front, and SEO and maintenance after launch.',
  related_slugs = '{}',
  seo_title = 'Website Development Company in Nepal',
  seo_description = 'Company websites, e-commerce sites, landing pages and CMS builds from Blink Buzz Creation in Kathmandu: fast, mobile-friendly and easy to update.'
where slug = 'web-development';

update public.services set
  grp = 'sub', parent = 'product-and-software-development', slug = 'software-development', sort_order = 2,
  title = 'Software and Web App Development',
  summary = 'Custom apps for real-world impact.',
  headline = 'Custom software and web apps built around how your team actually works.',
  items = array['Custom software','Internal tools','Dashboards','Web applications','API work'],
  for_whom = array['Businesses replacing spreadsheets, paper or phone calls','Startups building a first product (MVP)','Teams that need two systems to talk to each other','Organisations that need a portal, dashboard or booking system'],
  offerings = $j$[{"title":"Custom software","text":"Software for bookings, stock, records or approvals, built for your process. ERP and CRM included."},{"title":"Internal tools","text":"Simple tools that replace spreadsheets and repeated manual work."},{"title":"Dashboards","text":"Your data in one place, with the numbers your team actually checks."},{"title":"Web applications","text":"Portals, booking systems and products that run in the browser."},{"title":"API work","text":"Connect payment gateways, SMS, maps and your other tools."},{"title":"SaaS products","text":"Multi-user products with accounts, plans and billing."}]$j$,
  deliverables = array['Working software, deployed and ready to use','Admin tools and user guides','Technical documentation','Source code and accounts handed over'],
  faqs = $j$[{"q":"Should I build a mobile app or a web app?","a":"It depends on who uses it and how often. We will recommend one, and many projects start as a web app that works well on phones."},{"q":"What is an MVP?","a":"The smallest version worth launching. It gets real users using the product sooner, and their feedback shapes what comes next."},{"q":"Can you work with our existing system?","a":"Yes. We can connect to or extend existing software, or plan a careful move to a new one."}]$j$,
  related = 'Software projects often start with research, are designed in UI/UX, and are tested before every release.',
  related_slugs = '{}',
  seo_title = 'Custom Software and Web App Development in Nepal',
  seo_description = 'Custom software, internal tools, dashboards, web applications and API integrations built by Blink Buzz Creation in Kathmandu.'
where slug = 'software-and-mobile-apps';

update public.services set
  grp = 'sub', parent = 'product-and-software-development', slug = 'software-testing-qa', sort_order = 4,
  title = 'Software Testing and QA',
  summary = 'Deliver reliable and bug-free products.',
  items = array['Manual testing','Automated testing','Test plans','Bug reports','Release checks'],
  related_slugs = '{}',
  seo_title = 'Software Testing and QA Services in Nepal'
where slug = 'testing-and-quality-assurance';

update public.services set
  grp = 'sub', parent = 'product-and-software-development', slug = 'seo-website-optimization', sort_order = 5,
  title = 'SEO and Website Optimization',
  summary = 'Get found. Grow faster.',
  items = array['Technical SEO','Page speed','On-page content','Search tracking'],
  related_slugs = '{}',
  seo_title = 'SEO and Website Speed Optimization in Nepal'
where slug = 'seo-and-website-optimization';

update public.services set
  grp = 'sub', parent = 'product-and-software-development', slug = 'maintenance-support', sort_order = 6,
  title = 'Maintenance and Technical Support',
  summary = 'Keep your digital presence at its best.',
  items = array['Updates','Backups','Security patches','Bug fixes','Monthly support plans'],
  related_slugs = '{}',
  seo_title = 'Website Maintenance and Technical Support in Nepal'
where slug = 'website-maintenance-and-support';

update public.services set
  grp = 'sub', parent = 'product-design', slug = 'ui-ux-design', sort_order = 8,
  title = 'UI/UX Design',
  summary = 'Design experiences people love.',
  items = array['User research','User flows','Wireframes','Clickable prototypes','Visual interface design','Usability testing','Design handover'],
  offerings = $j$[{"title":"User research","text":"Interviews and testing to learn what users need."},{"title":"User flows and wireframes","text":"Sign-up, checkout and key journeys mapped and made simple."},{"title":"Clickable prototypes","text":"Screens you can click through, to test ideas before building."},{"title":"Visual interface design","text":"Polished screens for web and mobile."},{"title":"Usability testing","text":"Watch real people use it, and fix what trips them up."},{"title":"Handover to developers","text":"Specs, components and a design system your developers can build from."}]$j$,
  related_slugs = '{}',
  seo_title = 'UI/UX Design Company in Nepal'
where slug = 'ui-ux-and-product-design';

update public.services set
  grp = 'sub', parent = 'product-design', slug = 'graphic-design', sort_order = 9,
  title = 'Graphic Design and Brand Identity',
  summary = 'Build a strong brand presence.',
  items = array['Logo and brand identity','Colour and type guidelines','Social media graphics','Print and marketing material'],
  related_slugs = '{}',
  seo_title = 'Graphic Design and Brand Identity in Nepal'
where slug = 'graphic-and-brand-design';

-- 4. New sub-page: Mobile App Development (split from Software & Mobile Apps). Tools left empty until the team confirms them.
insert into public.services (slug, grp, parent, title, summary, headline, icon, image_url, items, for_whom, offerings, process, timeline, deliverables, technology, trust, faqs, related, related_slugs, seo_title, seo_description, sort_order, published)
values ('mobile-app-development', 'sub', 'product-and-software-development', 'Mobile App Development',
 'Custom apps for real-world impact.',
 'Android and iOS apps your customers or staff will actually use, released on the stores and kept up to date.',
 'phone', '/img/svc-app-v2.webp',
 array['Android and iOS apps','Cross-platform builds','App store release'],
 array['Businesses that want customers to book, order or pay from their phone','Startups launching an app as their main product','Organisations that need an app for staff in the field','Teams with a web product that now needs an app'],
 $j$[{"title":"Android apps","text":"Apps built for Android phones, tested on real devices."},{"title":"iOS apps","text":"Apps for iPhone, built to Apple's guidelines."},{"title":"Cross-platform builds","text":"One codebase for both phones, to save time and cost."},{"title":"App store release","text":"Listings, screenshots, builds and review on Google Play and the App Store."},{"title":"Backend and admin","text":"The server, database and admin panel behind the app."},{"title":"Updates after launch","text":"New features and fixes as people start using it."}]$j$,
 $j$[{"name":"Discover","text":"Map who will use the app and what it must do."},{"name":"Design","text":"Screens and flows tested with real users."},{"name":"Build in stages","text":"Useful parts ready early, not all at the end."},{"name":"Test on devices","text":"Checked on real Android and iOS phones before release."},{"name":"Release","text":"Store listings, review and launch handled."},{"name":"Improve","text":"Updates based on how people actually use it."}]$j$,
 'A first version (MVP) usually takes 8–14 weeks, plus app store review.',
 array['Apps published on Google Play and the App Store, where agreed','Admin panel and user guide','Technical documentation','Source code and store accounts handed over'],
 '{}',
 array['Tested on real Android and iOS devices','Built in stages so you see progress every week','You own the code and the store listings'],
 $j$[{"q":"Should I build a mobile app or a web app?","a":"It depends on who uses it and how often. We will recommend one, and many projects start as a web app that works well on phones."},{"q":"Android, iOS or both?","a":"Usually both, from one cross-platform codebase, which saves time and cost. We recommend separate native builds only when the app needs them."},{"q":"Who publishes the app to the stores?","a":"We prepare the listing, screenshots and builds and handle the submission. The developer accounts are in your name, so you own the app."}]$j$,
 'Apps usually start with research and UI/UX design, and are tested on real devices before every release.',
 '{}',
 'Mobile App Development in Nepal: Android and iOS',
 'Android and iOS apps from Blink Buzz Creation in Kathmandu: cross-platform builds, app store release and updates after launch.',
 3, true);

-- 5. Research and Development sub-pages: drafts, NOT published until the team confirms each item
insert into public.services (slug, grp, parent, title, summary, headline, icon, image_url, items, offerings, process, deliverables, related_slugs, seo_title, seo_description, sort_order, published)
values
('market-and-business-research', 'sub', 'research-and-development', 'Market and Business Research',
 'Market, competitors and customers, checked before you invest.',
 'Find out whether there is a market, who you are up against and whether the business model holds, before you spend on a build.',
 'chart', '/img/bulb-v2.webp',
 array['Market size and competitor review','Customer surveys and interviews','Business model checks','Feasibility studies','Business intelligence reports'],
 $j$[{"title":"Market size and competitor review","text":"How big the opportunity is and what already exists."},{"title":"Customer surveys and interviews","text":"What the people you want to serve actually need and would pay for."},{"title":"Business model checks","text":"Whether the numbers work: pricing, costs and how you earn."},{"title":"Feasibility studies","text":"Can it be done, at what cost, and what are the risks."},{"title":"Business intelligence reports","text":"Your own data turned into clear findings and charts."}]$j$,
 $j$[{"name":"Question","text":"Agree the decision the research must support."},{"name":"Research","text":"Desk research, surveys and interviews."},{"name":"Findings","text":"What we found, with the evidence."},{"name":"Recommendation","text":"Go, change or stop, and the next step."}]$j$,
 array['A written report with findings','Survey and interview results','A clear recommendation'],
 '{}', 'Market and Business Research in Nepal', 'Market size, competitor reviews, customer surveys and feasibility studies from Blink Buzz Creation in Kathmandu.', 11, false),
('product-research-and-development', 'sub', 'research-and-development', 'Product Research and Development',
 'Test the product idea with real users before the full build.',
 'Check that people want the product and that the main idea works, with research and a prototype, before committing to a full build.',
 'spark', '/img/bulb-v2.webp',
 array['Product idea validation','User needs research','Prototypes','Proof of concept','Feature planning and roadmap'],
 $j$[{"title":"Product idea validation","text":"Is the problem real, and does your idea solve it?"},{"title":"User needs research","text":"Interviews and observation with the people who would use it."},{"title":"Prototypes","text":"Clickable or working versions to put in front of users."},{"title":"Proof of concept","text":"A small build that proves the hardest part works."},{"title":"Feature planning and roadmap","text":"What to build first, what can wait, and why."}]$j$,
 $j$[{"name":"Question","text":"Agree what the product must prove."},{"name":"Research","text":"Talk to users and build the smallest test."},{"name":"Findings","text":"What users did and said, with the evidence."},{"name":"Recommendation","text":"What to build first, and a plan for it."}]$j$,
 array['A research report','A prototype or proof of concept','A feature plan and roadmap'],
 '{}', 'Product Research and Prototyping in Nepal', 'Product idea validation, user research, prototypes and proof-of-concept builds from Blink Buzz Creation in Kathmandu.', 12, false),
('technology-research-and-innovation', 'sub', 'research-and-development', 'Technology Research and Innovation',
 'Pick the right technology, and test new ones, before they reach your product.',
 'Compare tools, check what is technically possible and try new technology such as AI on a small scale, before it goes into your product.',
 'search', '/img/bulb-v2.webp',
 array['Technology and tool comparison','Technical feasibility checks','Testing new technologies such as AI','Architecture options','Innovation workshops'],
 $j$[{"title":"Technology and tool comparison","text":"Side-by-side options with costs, limits and a recommendation."},{"title":"Technical feasibility checks","text":"Can it be built, and what would make it hard?"},{"title":"Testing new technologies","text":"AI and other new tools tried on a small, safe scale first."},{"title":"Architecture options","text":"How the system could be structured, and the trade-offs."},{"title":"Innovation workshops","text":"Sessions with your team to find and shape new ideas."}]$j$,
 $j$[{"name":"Question","text":"Agree the technical question and the decision it feeds."},{"name":"Research","text":"Compare options and build small tests."},{"name":"Findings","text":"What worked, what did not, and the costs."},{"name":"Recommendation","text":"The technology to use and how to start."}]$j$,
 array['A technical report','Test builds or demos','A recommendation and plan'],
 '{}', 'Technology Research and Innovation in Nepal', 'Technology comparisons, technical feasibility checks, AI experiments and architecture options from Blink Buzz Creation in Kathmandu.', 13, false);

-- 6. Case studies point at the new service addresses
update public.projects set service_slugs = array['website-development','graphic-design','ui-ux-design'],
  industry = 'Education and student events',
  tools = array['React','TypeScript','Three.js','GSAP','Tailwind CSS','Supabase'],
  steps = $j$[{"title":"Research","text":"What students and schools need from a hackathon, and what would stop them joining."},{"title":"Name and brand","text":"The Prayogya name and the “From pressure to possibility” identity."},{"title":"Website design","text":"A 3D landing site that explains the event and makes signing up simple."},{"title":"Build and launch","text":"Online team registration, an admin panel for organisers and email confirmations."}]$j$
where slug = 'prayogya';
update public.projects set service_slugs = array['mobile-app-development','ui-ux-design','research-and-development'] where slug = 'clinic-booking-sample';
update public.projects set service_slugs = array['software-development','ui-ux-design'] where slug = 'retail-dashboard-sample';

-- 7. FAQ links to the new addresses
update public.faqs set links = (
  select coalesce(array_agg(case l
    when 'web-development' then 'website-development'
    when 'software-and-mobile-apps' then 'software-development'
    when 'testing-and-quality-assurance' then 'software-testing-qa'
    when 'seo-and-website-optimization' then 'seo-website-optimization'
    when 'website-maintenance-and-support' then 'maintenance-support'
    when 'ui-ux-and-product-design' then 'ui-ux-design'
    when 'graphic-and-brand-design' then 'graphic-design'
    else l end), '{}') from unnest(links) l)
where array_length(links, 1) > 0;

-- 8. The first event: Prayogya Edition 01
insert into public.events (title, starts_on, place, description, image_url, url, button_label, published, sort_order)
select 'Prayogya Edition 01', '2027-01-30', 'Kathmandu',
  'Prayogya is our hackathon series for students in Nepal. Edition 01 brings Grade 11–12 teams together to solve a real industry problem.',
  '/img/prayogya-og-image.webp', 'https://prayogya.blinkbuzz.com.np', 'Visit event website', true, 0
where not exists (select 1 from public.events where title = 'Prayogya Edition 01');

-- 9. Events section on the home page, straight after Our Services
update public.home_sections set position = position + 1 where position >= 3 and not exists (select 1 from public.home_sections where kind = 'events');
insert into public.home_sections (key, kind, position, visible, removed_at, content)
select 'events', 'events', 3, true, null, '{}'::jsonb
where not exists (select 1 from public.home_sections where kind = 'events');

-- 10. Footer line names the three services
update public.site_settings set footer_tagline = 'A software and digital product company in Kathmandu, Nepal: product and software development, product design, and research and development.' where id = 1;
