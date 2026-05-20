# AI Content Studio

AI-powered content and poster generation built with Next.js 14, Claude, DALL·E 3, and Supabase.

## Features

- **Content Generator** — blog posts, emails, social copy, product descriptions (Claude)
- **Poster Generator** — DALL·E 3 visuals with Sharp text overlays
- **History** — searchable, per-user generation history in Supabase
- **Authentication** — email/password via Supabase Auth
- **Dark mode**, responsive UI, toast notifications

## Prerequisites

- Node.js 18+
- [Anthropic API key](https://console.anthropic.com/)
- [OpenAI API key](https://platform.openai.com/api-keys)
- [Supabase project](https://supabase.com/)

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd generative_ai
npm install
```

### 2. Environment variables

Copy the example file and fill in your keys:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Anthropic API key for content generation |
| `OPENAI_API_KEY` | OpenAI API key for DALL·E 3 posters |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (no `/rest/v1/` suffix) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase legacy **anon public** JWT |
| `ALLOWED_ORIGINS` | Optional comma-separated CORS origins (production) |

### 3. Supabase database

1. In Supabase Dashboard → **Authentication → Providers**, enable **Email**.
2. Run SQL in **SQL Editor**:
   - Fresh install: `supabase/schema.sql`
   - Existing Phase 6 DB: `supabase/schema-auth-migration.sql`

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## API endpoints

| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/health` | GET | No | Health check & service status |
| `/api/generate-content` | POST | Yes | Generate content |
| `/api/generate-poster` | POST | Yes | Generate poster |
| `/api/add-text-overlay` | POST | Yes | Apply text overlay |
| `/api/content-history` | GET | Yes | List content history |
| `/api/content-history/[id]` | DELETE | Yes | Delete content item |
| `/api/poster-history` | GET | Yes | List poster history |
| `/api/poster-history/[id]` | DELETE | Yes | Delete poster item |

## Rate limits (per user)

| Action | Limit |
|--------|-------|
| Content generation | 10 / minute |
| Poster generation | 5 / minute |
| Text overlay | 20 / minute |
| History read | 120 / minute |
| History delete | 30 / minute |

> Rate limits use in-memory storage per server instance. For multi-region production, consider Redis (Upstash).

## Security

- Input sanitization on all user text fields
- Image paths restricted to `/generated-posters/`
- Security headers (HSTS, X-Frame-Options, etc.) via `vercel.json` and middleware
- CORS configurable via `ALLOWED_ORIGINS`
- Row-level security in Supabase scoped to `auth.uid()`
- API routes require authenticated session

## Deploy to Vercel

1. Push your repo to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add all environment variables from `.env.example`.
4. Deploy. `vercel.json` configures headers and build settings.

### Health check

After deploy, verify:

```
GET https://your-app.vercel.app/api/health
```

Returns `200` when all services are configured, `503` otherwise.

## Testing checklist

### Forms
- [ ] Content generator: empty submit shows validation errors
- [ ] Content generator: successful generation, copy, download
- [ ] Poster generator: validation, generation, overlay, download
- [ ] Example prompt chips populate fields
- [ ] Character counters update in real time

### Authentication
- [ ] Sign up creates account
- [ ] Sign in / sign out works
- [ ] Protected routes redirect to `/login` when logged out
- [ ] API returns 401 without session

### Errors
- [ ] Invalid API keys show friendly error (503)
- [ ] Rate limit returns 429 with toast message
- [ ] Content policy rejection shows clear poster error
- [ ] Error boundary renders on client crash

### Devices
- [ ] Mobile nav menu works
- [ ] Generator forms usable on tablet/phone
- [ ] Dark mode toggle persists after refresh
- [ ] Homepage hero and cards responsive

### Lighthouse (target scores)

Run after `npm run build && npm run start`:

```bash
npx lighthouse http://localhost:3000 --only-categories=performance,accessibility,best-practices,seo --view
```

Optimizations applied:
- `next/image` with lazy loading and WebP/AVIF
- Font subsetting via `next/font`
- Dynamic import for TextOverlayModal
- Security headers and metadata
- `poweredByHeader: false`

## Project structure

```
app/                  # Next.js App Router pages & API routes
components/           # UI components, Navbar, ErrorBoundary
lib/                  # Auth, DB, validation, rate limiting, logging
supabase/             # SQL schema and migrations
types/                # TypeScript types
```

## User documentation

In-app guides: [/docs](http://localhost:3000/docs)

## License

Private / internal use.
