# Personal Portfolio Hub

A personal website that serves as a central hub for organizing and displaying projects, ideas, and external links.

## Features

- **Overview** - Dashboard with stats and highlights of featured projects and recent ideas
- **Projects** - Full CRUD for projects with status tracking (active, in-progress, paused, idea), tags, categories, and featured flag
- **Ideas** - Capture and track ideas by status (raw, exploring, prototyping, shelved)
- **Links** - Bookmarks and external URLs organized by category with icon support
- **Dark/Light mode** - Theme toggle persisted to localStorage
- **Search + filter** - Search and filter by status/category on every section

## Architecture

- **Frontend**: React + Vite + Wouter routing + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend**: Express.js with in-memory storage (MemStorage)
- **Shared**: Drizzle schema + Zod types in `shared/schema.ts`

## Pages

- `/` - Overview/home dashboard
- `/projects` - Projects management
- `/ideas` - Ideas board
- `/links` - Links hub

## Key Files

- `shared/schema.ts` - Data models (projects, ideas, links, categories)
- `server/storage.ts` - MemStorage implementation + seed data
- `server/routes.ts` - REST API routes
- `client/src/App.tsx` - App shell with sidebar layout
- `client/src/components/app-sidebar.tsx` - Navigation sidebar
- `client/src/pages/` - Page components
