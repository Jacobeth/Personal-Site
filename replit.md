# Jacob Hyrum Nelson — Personal Portfolio Hub

A dark navy personal website that serves as the central hub for Jacob's projects, ideas, and external links. The homepage is a polished landing page with a hero section, experience strip, and quick navigation to all inner sections.

## Design
- Deep navy blue color scheme (`hsl(215 50% 7%)` background)
- Cyan/teal primary accent (`hsl(192 100% 55%)`)
- Top pill-style floating navigation bar
- Subtle glass-morphism card effects with `rgba(255,255,255,0.04)` backgrounds

## Homepage Sections
1. **Hero** — Name, title ("Builder and Chief Innovator"), bio, CTA buttons, headshot photo
2. **Experience Strip** — Scrollable horizontal strip of companies (RBS, GOLDPoint, Fintilect, Uprightly) with hover tooltips showing role + description
3. **Featured Projects** — Highlighted featured projects pulled from the API
4. **Quick Links Row** — Navigation tiles to Projects, Ideas, and Links pages

## Inner Pages
- `/projects` — Full CRUD for projects (status, tags, categories, featured flag, URL)
- `/ideas` — Ideas board with status grouping (raw, exploring, prototyping, shelved)
- `/links` — Link bookmarks organized by category with icon support

## Architecture
- **Frontend**: React + Vite + Wouter routing + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend**: Express.js with in-memory storage (MemStorage) seeded with demo data
- **Shared**: Drizzle schema + Zod types in `shared/schema.ts`
- **No auth** — personal/private tool, no user accounts

## Key Files
- `shared/schema.ts` — Data models (projects, ideas, links, categories)
- `server/storage.ts` — MemStorage + seed data
- `server/routes.ts` — REST API routes (`/api/projects`, `/api/ideas`, `/api/links`)
- `client/src/App.tsx` — App shell with TopNav
- `client/src/components/top-nav.tsx` — Floating pill navigation
- `client/src/pages/home.tsx` — Landing page with hero + experience strip
- `client/src/index.css` — Dark navy design tokens
- `client/public/images/jacob.png` — Headshot photo
- `client/public/images/fintilect-logo.png` — Fintilect company logo
