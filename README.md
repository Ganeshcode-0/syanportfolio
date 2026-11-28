# Video Editor Portfolio (`roxy-video-portfolio`)

Dark/Light theme editorial video editor portfolio inspired by `coderharshith.vercel.app` with NANI.EDITZ-style live auto-looping categories, a **16:9 Intro Showreel**, and a built-in **Portfolio Management Login (`/admin`)**.

## Features
- **Hero + Live Category Preview Cards**: 3-column desktop Hero with portrait cutout, glowing SVG Bezier curves, and 4 interactive niche cards (`Head Talking`, `Motion Graphics`, `Real Estate`, `SaaS Animations`) showing live auto-playing mini video thumbnails and opening an in-place auto-looping video showcase modal on click.
- **16:9 Intro Showreel (`#showreel`)**: Widescreen `16:9` showcase player directly beneath the Hero, auto-playing & looping with mute/unmute and fullscreen expand modal.
- **Categories Grid & Dedicated Pages (`/works/[slug]`)**: Live preview category cards linking to `/works/head-talking`, `/works/motion-graphics`, `/works/real-estate`, and `/works/saas-animations`.
- **Floating Bottom Contact Pill**: `Get in Touch` inquiry modal + WhatsApp + Instagram DM + Admin Login.
- **Portfolio Management Login (`/admin/login` → `/admin`)**: Edit the 16:9 Intro Showreel, replace video links across all 4 categories, set poster thumbnails, update Hero name/stats/WhatsApp/Instagram, view inquiries, and change login credentials.

## Deploying to Vercel (No Cloud Video Storage Needed)
1. Push this directory to a GitHub repository and import it in **Vercel**.
2. Set these **Server Environment Variables** in Vercel Project Settings (keep secret, no `NEXT_PUBLIC_` prefix):
   - `ADMIN_EMAIL` (e.g. `admin@syanedits.com`)
   - `ADMIN_PASSWORD` (strong password)
   - `SESSION_SECRET` (random 32+ character string)
3. Connect **one** lightweight persistence backend (JSON/text only, no file storage bucket required):
   - **Option A — Upstash Redis (Easiest, free tier):** Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (available via Vercel Marketplace → Upstash).
   - **Option B — Supabase Postgres (Database only):** Run [`supabase-schema.sql`](supabase-schema.sql) in Supabase SQL Editor and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy! All `/admin` video link swaps, password updates, and contact form inquiries will persist across deployments.

## Running Locally
```bash
npm install
npm run build
npm run start
```
- Public Portfolio: `http://localhost:3005`
- Portfolio Management Login: `http://localhost:3005/admin/login` (starter credentials: `admin@ryanedits.com` / `admin123`)
