# Dezan.dev — Software & AI Engineering Portfolio

A modern, professional portfolio website built with Next.js 16, showcasing projects, experience, education, and certifications. The site features automated GitHub synchronization, contact form integration, and comprehensive SEO optimization.

## Tech Stack

- **Framework:** Next.js 16.2.4 (App Router) with React 19.2.4
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS v4
- **Database:** Supabase PostgreSQL via Prisma 7.8.0 (`@prisma/adapter-pg`)
- **Email:** Resend (contact form)
- **Validation:** Zod 4.6.7
- **Theming:** `next-themes` with system preference support
- **Icons:** Lucide React, React Icons
- **Deployment:** Vercel

## Features

- **Dynamic Content:** Portfolio data served from Supabase PostgreSQL
- **GitHub Sync:** Automated repository metadata sync via GitHub Actions (every 3 days)
- **Contact Form:** Server-side validated form with Resend integration
- **SEO Optimized:** Dynamic sitemap, robots.txt, Open Graph images, JSON-LD schema
- **Accessibility:** WCAG 2.2 AA compliant with skip-to-content link, semantic HTML, keyboard navigation
- **Dark Mode:** System-aware theme switching with manual toggle
- **Responsive:** Mobile-first design with optimized layouts

## Routes

- `/` — Homepage with hero, stats, featured projects
- `/about` — Professional background and skills
- `/experience` — Work experience and roles
- `/education` — Academic history
- `/certifications` — Verified certifications
- `/projects` — Project showcase with filters
- `/projects/[slug]` — Detailed project pages
- `/contact` — Contact information and form
- `/api/cron/sync-github` — GitHub sync endpoint (protected)
- `/api/contact` — Contact form submission endpoint

## Environment Variables

Required environment variables (see `.env.example` for template):

- `DATABASE_URL` — Supabase Transaction Pooler connection string (port 6543)
- `DIRECT_URL` — Supabase Session Pooler for Prisma migrations (port 5432)
- `NEXT_PUBLIC_SITE_URL` — Public site URL (defaults to `https://mdeaupu.vercel.app`)
- `CRON_SECRET` — Secret for protecting the GitHub sync endpoint
- `GITHUB_USERNAME` — GitHub username for sync (defaults to `mdeaupu`)
- `GITHUB_TOKEN` — GitHub personal access token (optional, for higher rate limits)
- `GITHUB_PORTFOLIO_TOPIC` — Repository topic filter (defaults to `portfolio`)
- `RESEND_API_KEY` — Resend API key for contact form
- `CONTACT_EMAIL_TO` — Recipient email for contact form submissions

## Development

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run typecheck` — Run TypeScript compiler check
- `npx prisma migrate deploy` — Apply database migrations
- `npx prisma generate` — Generate Prisma client

## Database Migrations

The project uses Prisma 7.8.0 with Supabase PostgreSQL. Apply migrations in production:

```bash
npx prisma migrate deploy
```

**Important:** Never modify existing migrations in `prisma/migrations/20260428131045_init/`. Only create new migrations for schema changes.

## Deployment

The site is optimized for Vercel deployment:

1. Set all required environment variables in Vercel project settings
2. Connect GitHub repository
3. Deploy automatically on push to main branch

Ensure `DATABASE_URL` and `DIRECT_URL` are configured for Supabase connection pooling.

## Project Structure

- `src/app/` — Next.js App Router pages and API routes
- `src/components/` — React components (UI, layout, features)
- `src/lib/` — Utilities, Prisma client, formatting helpers
- `prisma/` — Database schema and migrations
- `docs/` — Project documentation (PRD, architecture, design system)
- `public/` — Static assets (images, documents)

## License

This is a personal portfolio project. All content and design are proprietary.
