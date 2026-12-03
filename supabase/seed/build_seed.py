"""Seed content for the BlinkBuzz site. Run: python3 supabase/seed/build_seed.py
Writes content.json (used for previews) and seed.sql (non-destructive upserts)."""
import json, pathlib

def svc(slug, grp, order, icon, title, summary, headline, for_whom, offerings, process, loop, timeline, deliverables, faqs, related, related_slugs, items, seo_title, seo_desc, engagement=None, technology=None, trust=None):
    return dict(slug=slug, grp=grp, sort_order=order, icon=icon, title=title, summary=summary, headline=headline, for_whom=for_whom,
                offerings=[dict(title=t, text=x) for t, x in offerings], process=[dict(name=n, text=x) for n, x in process], process_loop=loop,
                timeline=timeline, deliverables=deliverables, faqs=[dict(q=q, a=a) for q, a in faqs], related=related, related_slugs=related_slugs,
                items=items, seo_title=seo_title, seo_description=seo_desc, engagement=[dict(name=n, text=t, when=w) for n, t, w in (engagement or [])],
                technology=technology or [], trust=trust or [], published=True)

services = [
 svc('research-and-development','core',0,'search','Research & Development',
  'Evidence before investment: what to build, who it is for and whether it will work.',
  'Decisions made on evidence.',
  ['Founders testing an idea before paying for a build','Teams entering a new market or launching a new product','Managers who need clear answers from their own sales, finance or marketing data','Organisations with a specific question that needs proper research'],
  [('Feasibility study','Checks whether an idea, product or project is workable before money is spent: market demand, technical, financial and operational questions, ending in a clear go, adjust or stop.'),
   ('Market research','Customer and persona research, competitor and market analysis, market size and demand, market entry, surveys and interviews, product and concept testing.'),
   ('Research','Custom research on a question you set, using desk and field research, delivered as a written report.'),
   ('Business intelligence','KPIs and reporting dashboards, data collection and cleaning, joining sales, finance and marketing data, trend and forecast reports, BI tool setup and training.')],
  [('Brief','Agree the question, the decision it supports and how success is judged.'),('Plan','Choose methods, sources and sample, and fix the timeline.'),('Collect','Desk research, interviews, surveys or your own data, checked as we go.'),('Analyse','Turn the evidence into findings you can act on.'),('Report','A written report with recommendations; a feasibility study ends in go, adjust or stop.'),('Present','Walk your team through the findings and next steps.')],
  False,'Most studies take 2–6 weeks, depending on scope.',
  ['Feasibility report with a go / adjust / stop recommendation','Market research report','Custom research report','Dashboards and cleaned datasets','Presentation deck','Recommended next steps'],
  [('What is the difference between a feasibility study and market research?','A feasibility study asks whether an idea can work at all, across demand, technology, cost and operations, and ends with a recommendation. Market research looks closely at who will buy and who else is selling.'),
   ('How long does a study take?','Most take two to six weeks. A focused market scan can be quicker; a study with field interviews or surveys takes longer. We give you a fixed timeline after the brief.'),
   ('Do you use primary or secondary research?','Both. Desk (secondary) research is faster and cheaper; interviews and surveys (primary) answer questions nobody has published. We recommend the mix that fits your question and budget.'),
   ('Which BI tools do you use?','We work with the tools you already have where possible, and can set up dashboards in common BI and spreadsheet tools. Tell us what your team uses.'),
   ('Can you work with our existing data?','Yes. Most business intelligence work starts by cleaning and joining the data you already collect in sales, finance and marketing tools.'),
   ('Who owns the data and the report?','You do. Reports, datasets and dashboards are handed over to you at the end of the project.')],
  'A feasibility study is the natural first step before Product Development. Its findings become the requirements for the build and the user insight for Product Design.',
  ['product-development','product-design'],['Feasibility study','Market research','Research','Business intelligence'],
  'Research & Development: feasibility studies, market research and BI',
  'Feasibility studies, market research, custom research and business intelligence from BlinkBuzz in Kathmandu. Know what to build before you build it.',
  trust=['Confidentiality and an NDA on request','Personal data used only for the study and handled with care','Every source checked and cited in the report']),
 svc('product-development','core',1,'code','Product Development',
  'Software, apps and digital products taken from idea to launch by one team.',
  'From idea to a working product, built by one team.',
  ['Startups that need an MVP to test with real users','Businesses replacing spreadsheets and manual work with software','Product teams that need extra developers','Anyone taking over an existing product that needs fixing or finishing'],
  [('Custom web applications','Portals, dashboards and tools that run in the browser.'),('Mobile apps','iOS and Android apps, native or cross-platform.'),('SaaS products','Subscription software with accounts, roles and billing.'),('MVP builds','A first version small enough to ship fast and learn from.'),('Business software','Internal tools, ERP and CRM built around how your team works.'),('Integrations and APIs','Connect your systems and the services you already pay for.'),('Testing and quality assurance','Manual, automated, cross-browser, device and performance testing.'),('Maintenance and support','Fixes, updates and improvements after launch.')],
  [('Discover','Requirements, users and the smallest version worth building.'),('Design','Flows and screens agreed before code is written.'),('Build','Short cycles with a demo at the end of each one.'),('Test','On real devices and browsers, with test results you can read.'),('Release','Deployment to your hosting or the app stores.'),('Support','Fixes and improvements after launch.')],
  False,'An MVP typically takes 8–14 weeks; larger products are planned in phases.',
  ['Working software','Source code, owned by you on final payment','Technical documentation','Test results','Deployment to your hosting or app stores','Handover and training'],
  [('How long does an MVP take?','Usually eight to fourteen weeks, depending on how many features the first version needs. We help you cut it down to what is worth testing.'),
   ('How is the price set?','Fixed-scope projects are priced from the agreed scope. Dedicated teams and extra developers are priced per month. You get a written estimate before any work starts.'),
   ('Who owns the code?','You do, once the final invoice is paid. The repository is handed over with documentation.'),
   ('What happens after launch?','We fix defects found in real use and can keep improving the product on a support plan.'),
   ('Can you take over an existing product?','Yes. We start with a short code and architecture review so you know what you are working with.')],
  'Starts from the research findings and design files the same team produced, so nothing is lost between the idea and the code.',
  ['research-and-development','product-design'],['Web apps','Mobile apps','SaaS','MVPs','Business software','APIs','Testing and QA'],
  'Product Development: web apps, mobile apps, SaaS and MVPs',
  'Custom software, mobile apps, SaaS products and MVPs built, tested and supported by one team at BlinkBuzz, Kathmandu.',
  engagement=[('Fixed-scope project','An agreed scope, price and timeline.','Choose it when you know what you need and want a fixed budget.'),('Dedicated team','A team that works on your product month by month.','Choose it for a product that will keep changing after launch.'),('Extra developers','Our developers join your existing team and process.','Choose it when you have a team but need more hands.')],
  technology=['React','TypeScript','Node.js','Java and Spring Boot','PostgreSQL','Supabase','GitHub Actions'],
  trust=['Code kept in version control and reviewed before release','You own the code on final payment','Scope changes agreed in writing before work starts']),
 svc('product-design','core',2,'pen','Product Design',
  'UI/UX and product design that makes software easy to understand and use.',
  'Products people understand on first use.',
  ['Startups that need screens and flows before building','Teams whose product works but confuses its users','Developers who need designs they can build from','Companies that need one design language across products'],
  [('User research','Interviews and observation to learn what users actually need.'),('Information architecture and user flows','How content is organised and how people move through it.'),('Wireframes and clickable prototypes','Test the idea before the visual polish.'),('UI design for web, mobile and SaaS','High-fidelity screens in your brand.'),('Design systems','Reusable components so every screen stays consistent.'),('Usability testing','Watch real people use it and fix what trips them up.'),('UX audits and redesigns','Find what is wrong with an existing product and fix it.'),('Brand and visual design','Identity, graphics and marketing visuals that match the product.')],
  [('Research','Understand users, goals and constraints.'),('Structure','Information architecture and user flows.'),('Wireframe','Layouts without the polish, quick to change.'),('Visual design','High-fidelity screens in your brand.'),('Prototype and test','Real users try it; what we learn feeds back into the design.'),('Handover','Developer-ready files and components.')],
  True,'Most design projects take 3–8 weeks.',
  ['User flow diagrams','Wireframes','High-fidelity screens','Clickable prototype','Design system or component library','Developer handover files'],
  [('What is the difference between UI and UX?','UX is how the product works: the flows, structure and decisions a user makes. UI is how it looks: layout, type, colour and components. We do both.'),
   ('Which tools do you use?','Figma for design and prototypes, with files your developers can open directly.'),
   ('How many revision rounds are included?','Two rounds per stage as standard, agreed in the proposal. More can be added.'),
   ('Do you work with our developers?','Yes. We hand over components and specs, and stay available while they build.'),
   ('Can you redesign an existing product?','Yes. We start with a UX audit so the redesign fixes the real problems, not just the look.')],
  'Designs go straight to Product Development, and research findings shape the design brief.',
  ['research-and-development','product-development'],['User research','User flows','Prototypes','UI design','Design systems','Usability testing'],
  'Product Design: UI/UX, prototypes and design systems',
  'User research, UI/UX design, prototypes, design systems and usability testing from BlinkBuzz, Kathmandu.',
  trust=['Accessibility (WCAG 2.1 AA) built into every design','Developer-ready handover, so nothing is lost in the build']),
 svc('web-development','specialist',3,'layers','Web Development',
  'Websites and web apps that load fast, rank well and are easy to run.',
  'Websites that load fast, rank well and are easy to run.',
  ['Businesses that need a new or better website','Shops ready to sell online','Teams that want to edit their own site without a developer','Organisations that need a portal or dashboard'],
  [('Business and corporate websites','Clear, credible sites that turn visitors into enquiries.'),('E-commerce websites','Online shops with payments, stock and orders.'),('Custom web applications','Tools and platforms that run in the browser.'),('Web portals and dashboards','Logins, roles and data in one place.'),('CMS development','Edit pages and posts yourself, no code needed.'),('Landing pages','Focused pages for a campaign or launch.'),('Website redesign',"Keep what works, fix what doesn't."),('SEO and performance','Technical SEO, speed and Core Web Vitals.')],
  [('Plan','Goals, pages and the content you need.'),('Design','Layouts and look agreed before the build.'),('Build','Fast, accessible, editable.'),('Test','Every page on phones, tablets and desktops.'),('Launch','Domain, hosting, analytics and search setup.'),('Look after','Updates, backups and fixes after launch.')],
  False,'Most websites take 3–8 weeks.',
  ['Live website on your domain','A CMS your team can edit','SEO setup and analytics','Training and documentation'],
  [('How long does a website take?','Usually three to eight weeks, mostly depending on how quickly the content is ready.'),('Can we update the site ourselves?','Yes. Every site comes with an editor and a short training session.'),('Do you handle hosting and the domain?','We can set them up in your name so you always own them.'),('Will it work on phones?','Yes. Every page is designed and tested for phones first.'),('Do you do SEO?','Technical and on-page SEO are part of every build, and available on their own for existing sites.')],
  'Research tells you what the site must do; Product Design shapes how it feels.',
  ['product-design','research-and-development'],['Business websites','E-commerce','Web apps','Portals','CMS','SEO'],
  'Web Development: business websites, e-commerce and web apps',
  'Fast, accessible business websites, online shops, portals and web apps from BlinkBuzz, Kathmandu.',
  trust=['HTTPS, backups and updates included in support plans','You own the domain, content and code']),
 svc('software-and-mobile-apps','specialist',4,'phone','Software & Mobile Apps',
  'Apps and business software built around how your team actually works.',
  'Apps and business software built around how your team works.',
  ['Businesses that run on spreadsheets and paper','Companies that need an app for customers or staff',"Teams connecting systems that don't talk to each other",'Founders building a SaaS product'],
  [('Android and iOS applications','Apps for your customers or your team.'),('Cross-platform applications','One codebase for iPhone and Android.'),('Custom business software','Replace manual work with software that fits.'),('ERP and CRM solutions','Customers, stock, orders and finance in one system.'),('API development and integration','Connect your tools and data.'),('SaaS product development','Accounts, subscriptions and admin built in.'),('Testing and QA','Manual, automated, API and performance testing.'),('Maintenance and support','Updates, fixes and new features after launch.')],
  [('Discover','How your team works today and what must change.'),('Design','Screens and data agreed up front.'),('Build','In short cycles with regular demos.'),('Test','On real devices, with automated checks.'),('Release','App stores, servers and data migration.'),('Support','Updates, fixes and new features.')],
  False,'A first release typically takes 8–16 weeks.',
  ['Working apps and software','Source code you own','Admin tools and documentation','Test reports','App store submission','Training for your team'],
  [('Native or cross-platform?','Cross-platform is usually faster and cheaper for business apps. We recommend native when an app needs deep device features.'),('Can you connect to our existing systems?','Yes, through their APIs or a data import. We check what is possible during discovery.'),('Do you publish to the App Store and Play Store?','Yes, under your developer accounts so you own the listings.'),('What happens if we need changes later?','We offer support plans, or quote changes as small projects.'),('How do you test?','Manual testing on real devices plus automated tests for the parts that must never break.')],
  'Often starts with a feasibility study, and the screens come from Product Design.',
  ['product-development','research-and-development'],['iOS and Android','Cross-platform','Business software','ERP and CRM','APIs','SaaS'],
  'Software & Mobile App Development',
  'Android and iOS apps, cross-platform apps, ERP and CRM, APIs and SaaS products from BlinkBuzz, Kathmandu.',
  trust=['Data protected with roles, backups and encryption in transit','You own the code and the data']),
 svc('graphic-and-brand-design','specialist',5,'spark','Graphic & Brand Identity',
  'A brand people recognise, used the same way everywhere it appears.',
  'A brand people recognise, used the same way everywhere.',
  ['New companies that need to look like a business from day one','Businesses whose look has drifted over the years','Teams launching a product or campaign','Anyone who needs consistent social and print material'],
  [('Logo design','A mark that works small, large, in colour and in black.'),('Brand identity systems','Colour, type and imagery that belong together.'),('Brand guidelines','Rules your team and suppliers can follow.'),('Marketing graphics','Ads, banners and campaign visuals.'),('Social media creatives','Templates and posts in your brand.'),('Business stationery','Cards, letterheads and print.'),('Digital brand assets','Icons, illustrations and presentation templates.')],
  [('Discover','Who you are, who you serve and who you compete with.'),('Explore','Directions to choose from.'),('Refine','Develop the chosen direction.'),('Systemise','Colours, type and rules.'),('Deliver','Files for every use, plus guidelines.')],
  False,'A logo and identity typically take 2–4 weeks.',
  ['Logo files for print and screen','Colour and type system','Brand guidelines','Templates for social and presentations'],
  [('How many logo concepts do we see?','Usually two or three directions, then we refine the one you choose.'),('What files do we get?','Vector and image files for print and screen, in colour, black and white.'),('Do you design social media posts?','Yes, as one-off creatives or reusable templates your team can edit.'),('Can you refresh our existing logo?',"Yes. Sometimes a refresh is better than a full rebrand; we'll tell you which."),('Who owns the design?','You do, once the final invoice is paid.')],
  'Your identity carries into your website, app and product screens.',
  ['ui-ux-design','web-development'],['Logo','Brand identity','Guidelines','Marketing graphics','Social media','Stationery'],
  'Graphic & Brand Identity Design',
  'Logo design, brand identity systems, guidelines, marketing graphics and social media creatives from BlinkBuzz, Kathmandu.',
  trust=['Original work: you own the rights on final payment']),
 svc('ui-ux-design','specialist',6,'users','UI/UX Design',
  'Interfaces that make the next step obvious.',
  'Interfaces that make the next step obvious.',
  ['Websites that get visits but few enquiries','Apps where users get stuck','Teams about to build and needing screens first','Products that need a consistent design system'],
  [('Website UI/UX design','Layouts that guide visitors to act.'),('Mobile app interface design','Screens built for thumbs and small displays.'),('User research','Learn what users need before designing.'),('Wireframing and prototyping','Try it before building it.'),('Design systems','Components that keep every screen consistent.'),('User journey design','The path from first visit to done.'),('Product interface redesign','Fix what confuses users today.'),('Usability testing','Real users, real feedback.')],
  [('Research','Users, goals and what gets in their way.'),('Flows','Journeys and structure.'),('Wireframes','Layouts to test the idea.'),('UI','High-fidelity screens.'),('Test','Real users, real feedback, then refine.')],
  True,'Most UI/UX projects take 2–6 weeks.',
  ['User journeys','Wireframes','High-fidelity screens','Clickable prototype','Design system','Developer handover'],
  [('Do you design for both web and mobile?','Yes, and we design mobile first so it works where most people use it.'),('Will our developers be able to build it?','Yes. We hand over components, specs and a prototype, and answer their questions.'),('How do you test designs?','With clickable prototypes and real users, before anything is built.'),('How many revisions are included?','Two rounds per stage as standard.'),('Can you work with our brand?','Yes. We use your existing brand, or create one with our brand team.')],
  'Works hand in hand with Product Design and Web Development.',
  ['product-design','web-development'],['Web UI/UX','App UI','User research','Prototypes','Design systems','Redesigns'],
  'UI/UX Design for websites and apps',
  'Website and mobile app UI/UX design, user research, prototypes and design systems from BlinkBuzz, Kathmandu.',
  trust=['Accessible colour, type and focus states by default']),
]

projects = [
 dict(slug='prayogya', name='Prayogya', tagline='Hackathon series, platform and event brand', client='BlinkBuzz (own project)', is_sample=False, year='2026',
  service_slugs=['product-development','product-design','graphic-and-brand-design','web-development'],
  summary='Our own hackathon series for students in Nepal, with its brand, website, registration and admin built in-house.',
  problem='Students in Nepal rarely get to work on a real industry problem under time pressure, with mentors and an audience. We wanted a hackathon series that does that, edition after edition, and needed a brand and a platform to run it.',
  approach='We researched who the first edition should serve (Grade 11–12 students), designed the Prayogya identity, and built the website with team registration, partner requests, an editions archive and an admin panel so organisers can update everything without a developer. Registration emails reach organisers and team leaders automatically.',
  result='Edition 01 is open for registration for 30 January 2027 in Kathmandu. The same platform will run later editions for other audiences without a rebuild.',
  metrics=[], url='https://prayogya.blinkbuzz.com.np', status='upcoming', featured=True, sort_order=0,
  seo_description='How BlinkBuzz designed and built Prayogya, a hackathon series and registration platform for students in Nepal.'),
 dict(slug='sample-clinic-booking-mvp', name='Clinic booking MVP', tagline='From feasibility study to a working booking app', client='Sample project', is_sample=True, year='',
  service_slugs=['research-and-development','product-development','product-design'],
  summary='A sample project showing how research, design and development work together on one product.',
  problem='A group of small clinics take appointments by phone. Patients wait on hold, and staff double-book when the line is busy. Before spending on an app, the owners want to know whether patients would actually book online.',
  approach='A two-week feasibility study with patient interviews and a short survey, then clickable prototypes tested with patients and front-desk staff, then an MVP: online booking, SMS reminders and a staff dashboard, built in two-week cycles with a demo after each.',
  result='This sample shows the shape of a typical engagement: a go / adjust / stop recommendation first, tested designs second, and a working first version third. Real results will replace it when client work can be published.',
  metrics=[], url=None, status='past', featured=True, sort_order=1, seo_description='Sample project: how BlinkBuzz takes a clinic booking idea from feasibility study to MVP.'),
 dict(slug='sample-retail-sales-dashboard', name='Retail sales dashboard', tagline='Business intelligence from data the shop already had', client='Sample project', is_sample=True, year='',
  service_slugs=['research-and-development','software-and-mobile-apps'],
  summary='A sample business intelligence project: cleaning and joining sales, stock and marketing data into one dashboard.',
  problem='A retailer with three outlets keeps sales in a POS system, stock in spreadsheets and ad spend in Facebook. Managers cannot see which products, stores or campaigns actually make money.',
  approach='Agree the five KPIs that matter, clean and join the three data sources, and build a dashboard with weekly trend and forecast views. Train the managers to read and update it themselves.',
  result='This sample shows what a BI engagement delivers: agreed KPIs, cleaned datasets, a working dashboard and a trained team. It will be replaced with a real case study when one can be named.',
  metrics=[], url=None, status='past', featured=False, sort_order=2, seo_description='Sample project: a business intelligence dashboard joining sales, stock and marketing data.'),
]

settings = dict(
 hero_kicker='Research, development and design, from Kathmandu to anywhere',
 hero_subtitle='We research what to build, build it, and design how people use it: one team from first question to finished product.',
 about_body='Research tells you what to build, development builds it, and design shapes how people use it.',
 footer_tagline='Research, product development and design for startups, businesses and organisations.',
 site_title='BlinkBuzz · Research, product development and design',
 story_title='From the classroom to the business room.',
 story_body="""*Draft: replace with the founders' own words in Admin → Content.*

BlinkBuzz started the way a lot of good teams do: as classmates who kept ending up on the same projects. Group assignments turned into late-night builds, and the builds kept getting more ambitious.

Somewhere along the way we noticed that we already worked like a company. One of us would dig into the research, another would design, another would build, and we trusted each other to deliver. When people outside class started asking us to make things for them, it felt natural to make it official.

So we went from the classroom to the business room. **Blink Buzz Creation** is that same team, now working for clients: researching what is worth building, building it, and designing it so people understand it on first use.

Our first big project was our own: **Prayogya**, a hackathon series that gives students in Nepal a real industry problem, mentors and a stage. It is the kind of thing we wish we had when we were starting out.""",
 values_list=[dict(name='Evidence first', text='We find out what is worth building before we build it.'),dict(name='One team', text='Research, design and development talk every day, so nothing is lost in a handover.'),dict(name='Plain honesty', text='Real timelines, real results, and sample projects labelled as samples.'),dict(name='In it for the long run', text='We stay on after launch to keep things working and improving.')],
 careers_body="""We grew from a group of classmates, so we know what it is like to be starting out.

**We'd like to hear from:**

- Students and recent graduates in software, design, data or business
- Freelancers who research, design or build
- Agencies that want a partner for research, development or design work

Tell us what you do and what you want to work on, with a link to your work if you have one.""",
 privacy_body="""*Draft: have this checked against the data-protection law in the markets you serve before launch.*

## Who we are
Blink Buzz Creation ("BlinkBuzz", "we") runs www.blinkbuzz.com.np. Contact: info@blinkbuzz.com.np, Kathmandu, Nepal.

## What we collect
- **Forms:** your name, email, and anything else you choose to send (phone, company, project details) when you use the contact, quote, careers or newsletter forms.
- **Analytics:** only if you accept cookies, Google Analytics records anonymised usage such as pages visited, device type and approximate country.

## Why we use it
- To reply to your message or quote request, and to send you a copy of what you sent.
- To send the newsletter, only if you subscribed. Every email has a way to unsubscribe.
- To understand which pages are useful, only if you accepted analytics cookies.

We do not sell your data or use it for anything else.

## Where it is kept
Form submissions are stored securely with our hosting provider (Supabase) and in our business email. Analytics data is processed by Google.

## How long we keep it
Enquiries for up to 24 months after our last contact, subscribers until they unsubscribe, unless the law requires longer.

## Your choices
You can ask to see, correct or delete your data at any time by emailing info@blinkbuzz.com.np. You can change your cookie choice from the "Cookie settings" link in the footer.""",
 terms_body="""*Draft: have this reviewed before launch.*

## Using this website
The content of www.blinkbuzz.com.np is for general information about Blink Buzz Creation and its services. It may change without notice.

## Quotes and proposals
A quote request is not a contract. Work starts only after both sides agree a written proposal or contract.

## Intellectual property
Text, design, logos and images on this site belong to Blink Buzz Creation or are used with permission. Do not copy them without asking.

## Sample projects
Projects marked "Sample project" illustrate how we work. They are not named client work.

## Links to other sites
We are not responsible for the content of websites we link to.

## Contact
Questions about these terms: info@blinkbuzz.com.np.""",
)

seo_rows = [
 dict(path='/', title='', description=''),
]

out = pathlib.Path(__file__).parent
(out / 'content.json').write_text(json.dumps(dict(services=services, projects=projects, settings=settings), ensure_ascii=False, indent=1))

def q(v):
    if v is None: return 'null'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, (list, dict)):
        if isinstance(v, list) and all(isinstance(x, str) for x in v):
            return 'array[' + ','.join(q(x) for x in v) + ']::text[]' if v else "'{}'::text[]"
        return "$j$" + json.dumps(v, ensure_ascii=False) + "$j$::jsonb"
    return "$t$" + str(v) + "$t$"

sql = ["-- Generated by supabase/seed/build_seed.py. Non-destructive: upserts by slug, hides old rows."]
cols = list(services[0].keys())
for s in services:
    sets = ', '.join(f'{c} = excluded.{c}' for c in cols if c != 'slug')
    sql.append(f"insert into public.services ({', '.join(cols)}) values ({', '.join(q(s[c]) for c in cols)}) on conflict (slug) do update set {sets};")
sql.append("update public.services set published = false where slug is null;")
pcols = list(projects[1].keys())
# Prayogya: update the existing row in place, then upsert the samples
p0 = projects[0]
sql.append("update public.projects set " + ', '.join(f"{c} = {q(p0[c])}" for c in p0 if c != 'sort_order') + " where name ilike '%prayogya%';")
for p in projects[1:]:
    sets = ', '.join(f'{c} = excluded.{c}' for c in pcols if c != 'slug')
    sql.append(f"insert into public.projects ({', '.join(pcols)}, published) values ({', '.join(q(p[c]) for c in pcols)}, true) on conflict (slug) do update set {sets};")
sql.append("update public.site_settings set " + ', '.join(f"{k} = {q(v)}" for k, v in settings.items()) + " where id = 1;")
(out / 'seed.sql').write_text('\n'.join(sql) + '\n')
print('ok', len('\n'.join(sql)))
