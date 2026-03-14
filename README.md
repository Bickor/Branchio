# Branchio

A family tree web application built with Next.js, React, and Supabase.

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Docker](https://www.docker.com/) (for local Supabase)
- npm (comes with Node.js)

## Quick Start

```bash
npm run setup
```

This single command will:

1. Install npm dependencies
2. Start the local Supabase stack via Docker (Postgres, Auth, REST API, Studio)
3. Apply database migrations and seed sample data (9 people, 13 relationships)
4. Start the Next.js dev server

Once running:

- **App:** [http://localhost:3000](http://localhost:3000)
- **Supabase Studio:** [http://127.0.0.1:54323](http://127.0.0.1:54323)

> First run pulls Docker images and takes a few minutes. Subsequent runs are fast.

### Environment variables

The setup script uses default local Supabase keys. If you need to customize, create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon key from `npx supabase status`>
```

## Project Structure

```
Branchio/
├── app/
│   ├── components/       # React components
│   │   ├── graph/        # Graph visualization (GraphView, GraphNode, GraphLegend)
│   │   └── modals/       # Modal dialogs (Add/Edit person, relationships)
│   ├── hooks/            # React hooks (useFamilyTree, useCanvasPan)
│   ├── lib/              # Supabase client + DB row mappers
│   ├── types/            # TypeScript interfaces
│   ├── utils/            # Layout algorithm, tree helpers, ID generation
│   ├── constants/        # Relationship metadata, storage keys
│   ├── page.tsx          # Entry point
│   └── layout.tsx        # Root layout
├── supabase/
│   ├── config.toml       # Supabase local config
│   ├── migrations/       # SQL migrations (schema)
│   ├── seed.sql          # Sample data for development
│   └── seed/             # JSON seed data (portable format)
└── public/               # Static assets
```

## Useful Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npx supabase start` | Start local Supabase stack |
| `npx supabase stop` | Stop local Supabase stack |
| `npx supabase db reset` | Reset DB, re-run migrations + seed |
| `npx supabase status` | Show local Supabase URLs and keys |
| `npx supabase migration new <name>` | Create a new migration file |

## Supabase Studio

When Supabase is running locally, you can access the Studio UI at:

**[http://127.0.0.1:54323](http://127.0.0.1:54323)**

This gives you a visual database editor, SQL editor, and API documentation — the same interface as Supabase cloud.

## Database Schema

### `people`

| Column | Type | Description |
|---|---|---|
| `id` | UUID (PK) | Auto-generated |
| `name` | TEXT | Required, non-empty |
| `birth_year` | TEXT | Birth year |
| `death_year` | TEXT | Death year |
| `notes` | TEXT | Free-text notes |
| `created_at` | TIMESTAMPTZ | Auto-set |
| `updated_at` | TIMESTAMPTZ | Auto-updated via trigger |

### `relationships`

| Column | Type | Description |
|---|---|---|
| `id` | UUID (PK) | Auto-generated |
| `person_a_id` | UUID (FK) | References `people.id`, cascades on delete |
| `person_b_id` | UUID (FK) | References `people.id`, cascades on delete |
| `type` | TEXT | One of: `married`, `divorced`, `adopted`, `sibling`, `partner`, `father`, `mother` |
| `year` | TEXT | Year of the relationship event |
| `notes` | TEXT | Free-text notes |
| `created_at` | TIMESTAMPTZ | Auto-set |
| `updated_at` | TIMESTAMPTZ | Auto-updated via trigger |

**Constraints:**
- Unique relationship per `(person_a_id, person_b_id, type)`
- No self-relationships (`person_a_id != person_b_id`)
- Foreign keys cascade on delete (deleting a person removes their relationships)

## Tech Stack

- **Next.js 16** + React 19 + TypeScript
- **Tailwind CSS v4** for styling
- **Supabase** (Postgres + PostgREST) for persistence
- **Docker** for local Supabase stack
