# BlinkBuzz company website

**Blink Buzz Creation (BlinkBuzz)** at **https://www.blinkbuzz.com.np**, built to the *Website Requirements Document v0.1* (3 Dec 2026).
Separate from the Prayogya hackathon site (`dipesh-malla/blinkbuzz-hackathon` → prayogya.blinkbuzz.com.np), with its own Supabase project.

- **Front end:** React 19, Vite, TypeScript, Tailwind v4 · Space Grotesk + Inter · forest / ivory / sage / orange
- **Backend:** Supabase project `blinkbuzz-company` (`dfhllopzogzwdelcyuft`) · edge function `notify` for email
- **Hosting:** GitHub Pages via Actions, custom domain from `public/CNAME`

## Pages
| Path | What |
|---|---|
| `/` | Value proposition, one-team diagram, services, personas, founding story, featured work, process, insights |
| `/about` | Founding story (classroom → business room), founders, values, team |
| `/services`, `/services/:slug` | Overview + one page per service in the section 6.1 order (headline → who → offer → process → deliverables → proof → FAQ → related → CTA) |
| `/portfolio`, `/portfolio/:slug` | Case studies filtered by service line (problem, approach, result); samples are labelled |
| `/insights`, `/insights/:slug` | Articles by category with share links (hidden from the menu until one is published) |
| `/contact`, `/quote` | Contact form; three-step quote form routed to the service lead |
| `/careers`, `/privacy`, `/terms`, 404 | |

## Admin (`/admin`)
Quotes · Messages · Content · Services · Work · Insights · Team · Subscribers · SEO · Brand · Settings.
Everything on the site is editable there (FR-11). Settings holds the Gmail sender (app password is write-only),
GA4 ID, booking link, WhatsApp button and the timelines switch.

## Requirements coverage
FR-1–12, 15–23 built. FR-13 (site search) not built: a "Could" item, worth adding once there are enough articles.
NFR: lazy-loaded pages and images, WCAG-minded markup (labels, focus states, reduced motion, skip link),
HTTPS via GitHub Pages, per-page HTML + sitemap for search (`scripts/seo-build.mjs`), Organization/Service/FAQ/Article structured data.

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Push to `main`. The workflow builds with the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` repository secrets
and generates one HTML page per route plus `sitemap.xml`. After launch, submit the sitemap in Google Search Console.

## Content seed
`supabase/seed/build_seed.py` holds the starting copy for services, sample projects, story and legal drafts.
Run it to regenerate `seed.sql` (non-destructive upserts).

## Admin access
Add a user in Supabase → Authentication, then:
```sql
insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
```
