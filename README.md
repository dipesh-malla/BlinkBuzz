# BlinkBuzz company website

The main site for **Blink Buzz Creation (BlinkBuzz)** at **https://www.blinkbuzz.com.np**.
Separate from the hackathon site (`dipesh-malla/blinkbuzz-hackathon` → prayogya.blinkbuzz.com.np), with its own Supabase project.

- **Front end:** React 19 + Vite + TypeScript + Tailwind v4, "Forest & Citrus" palette
- **Backend:** Supabase project `blinkbuzz-company` (`dfhllopzogzwdelcyuft`, Mumbai region)
- **Hosting:** GitHub Pages via Actions, custom domain from `public/CNAME`

## What's on the site
One-page home: Hero · About · What we do (services) · Projects (NIRX/Prayogya featured) · Team · Contact form.
Everything is editable at **/admin**: site text, hero numbers, socials, services, projects, team, photos, and contact-form messages.
Sections with no published content (e.g. Team) are hidden automatically.

## Run locally
```bash
cp .env.example .env   # already holds the public URL + publishable key
npm install
npm run dev
```

## Deploy (one-time setup)
1. **Repo → Settings → Secrets and variables → Actions**, add:
   - `VITE_SUPABASE_URL` = `https://dfhllopzogzwdelcyuft.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = the publishable key in `.env.example`
2. **Repo → Settings → Pages → Source: GitHub Actions.**
3. Push to `main` (or re-run the "Deploy to GitHub Pages" workflow).
4. In Pages settings, confirm the custom domain `www.blinkbuzz.com.np` and tick **Enforce HTTPS** once the certificate is issued.
   Cloudflare: `www` CNAME → `dipesh-malla.github.io`, **DNS only (grey cloud)**.
5. Optional: Cloudflare redirect rule from `blinkbuzz.com.np` → `https://www.blinkbuzz.com.np`.

## Admin access
1. Supabase dashboard → **Authentication → Users → Add user** (email + password, auto-confirm).
2. SQL editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Sign in at `/admin`.
Also turn off public sign-ups: **Authentication → Sign In / Providers → Allow new users to sign up: off.**

## Keep-alive
`.github/workflows/keep-alive.yml` pings Supabase every 3 days so the free project doesn't pause.
