<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:0a0a0a,100:1a3a3a&text=Recall&fontColor=e5e5e5&section=header&fontSize=60&animation=fadeIn">
  <img alt="Recall" src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:ffffff,100:1a3a3a&text=Recall&fontColor=0a0a0a&section=header&fontSize=60&animation=fadeIn" width="100%">
</picture>

<p align="center">
  <strong>Personal instant memory system</strong><br>
  Capture anything · Find everything · Forget nothing
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Qwik-18BFFF?style=flat-square&logo=qwik&logoColor=white" alt="Qwik">
  <img src="https://img.shields.io/badge/Fastify-000000?style=flat-square&logo=fastify&logoColor=white" alt="Fastify">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/coverage-97%25-brightgreen?style=flat-square" alt="Coverage">
</p>

---

## What is Recall?

Recall is a **personal memory system** for people who consume too much information and forget too much of it.

It solves one specific problem: **you find something interesting, save it in 1 second, and retrieve it in 1 second when you need it.**

Not a notes app. Not a bookmark manager. A **memory layer** for your digital life.

## Features

### ⚡ Quick Capture
Single command bar input. Type anything — text, URL, idea — and press Enter. That's it.

```
https://arxiv.org/abs/2302.04761  →  auto-fetches title, favicon, description
"idea: build a memory graph"      →  saved as text
```

### 🔍 Instant Full-Text Search
Powered by PostgreSQL `tsvector`. Results appear as you type. Supports partial and fuzzy matching across note content and titles.

### 🧠 Memory Rewind
Every session, Recall resurfaces notes you haven't seen recently. Least-viewed notes bubble up first. Powered by a `note_views` table that tracks exposure.

### 🏷️ Tagging
Add tags on save. Filter timeline by tags. Tag co-occurrence powers the **Memory Graph**.

### 🔗 Link Intelligence
Save a URL → Recall fetches the page title, favicon, and meta description automatically.

### 📦 Timeline
Reverse-chronological feed of everything you've saved. Edit or delete in place.

### 📊 Memory Graph
See how your tags connect. Tag co-occurrence generates an edge-weighted graph showing thematic clusters in your knowledge.

### 📜 Event Log
Every action (`note_created`, `note_updated`, `note_deleted`) is recorded with full JSON payload.

### 📈 Observability
Request latency (p50/p95/p99), status code distribution, memory usage — available at `/api/metrics`.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | [Qwik](https://qwik.dev/) + [Qwik City](https://qwik.dev/docs/qwikcity/) |
| Backend | [Fastify](https://fastify.dev/) (TypeScript) |
| Database | [PostgreSQL](https://www.postgresql.org/) with full-text search |
| ORM | [Prisma](https://www.prisma.io/) |
| Logging | [Pino](https://getpino.io/) |
| Validation | [Zod](https://zod.dev/) |
| Tests | [Vitest](https://vitest.dev/) + [Playwright](https://playwright.dev/) |
| CI/CD | [GitHub Actions](https://github.com/features/actions) |

## Architecture

```
recall/
├── apps/
│   ├── api/                    # Fastify backend
│   │   ├── src/
│   │   │   ├── controllers/    # Route handlers
│   │   │   ├── services/       # Business logic + events + metrics + recall engine
│   │   │   ├── repositories/   # Prisma data access
│   │   │   ├── middleware/     # Error handler + observability
│   │   │   ├── config/         # Env validation, logger, database
│   │   │   └── routes.ts       # API route registration
│   │   └── tests/              # 85 tests across 12 files
│   └── web/                    # Qwik City frontend
│       ├── src/
│       │   ├── components/     # CommandPalette, Timeline, NoteCard, MemoryRewind, etc.
│       │   ├── routes/         # index.tsx, layout.tsx
│       │   └── utils/          # API client, formatters
│       └── tests/              # Playwright E2E tests
├── packages/
│   └── shared/                 # Shared types, validation, utilities
└── .github/workflows/ci.yml    # CI pipeline
```

### Backend Architecture (Clean Architecture)

```
Routes → Controllers → Services → Repositories → Prisma → PostgreSQL
                            ↕
                     Event Service
                            ↕
                      Event Log (DB)
```

The service layer emits events for every mutation, the metrics layer tracks every request, and the recall engine queries view history to surface forgotten notes.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/notes` | Create a note |
| `GET` | `/api/notes` | Timeline (paginated) |
| `GET` | `/api/notes/search?q=` | Full-text search |
| `GET` | `/api/notes/:id` | Get note by ID |
| `PATCH` | `/api/notes/:id` | Update note |
| `DELETE` | `/api/notes/:id` | Delete note |
| `GET` | `/api/tags` | List user tags |
| `GET` | `/api/recall/daily?count=` | Memory Rewind |
| `GET` | `/api/recall/graph` | Memory Graph data |
| `GET` | `/api/events` | Event log |
| `GET` | `/api/metrics` | System metrics |

## Quick Start

### Prerequisites
- Node.js >= 20
- PostgreSQL >= 16
- pnpm (`npm install -g pnpm`)

### Setup

```bash
# Clone
git clone https://github.com/Gabriele06-local/recall.git
cd recall

# Install
pnpm install

# Approve build scripts
pnpm approve-builds @prisma/client @prisma/engines prisma esbuild sharp

# Generate Prisma client
cd apps/api && npx prisma generate && cd ../..

# Set up database
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env with your DATABASE_URL

# Push schema
pnpm --filter @recall/api exec prisma db push

# Run
pnpm dev          # Starts API on :3001 and web on :5173
```

### Test

```bash
pnpm test                      # Unit + integration (85 tests)
pnpm --filter @recall/api exec vitest run --coverage  # With coverage
```

## Performance

- **Capture latency:** <50ms (server side) + link metadata fetch (async, ~500ms for URLs)
- **Search latency:** <20ms for typical queries (PostgreSQL tsvector + GIN index)
- **Frontend:** Qwik's resumability ensures near-zero JS overhead on load
- **Bundle:** Main JS chunk is ~25KB gzipped, with route-based code splitting

## Quality

- **97% line coverage** across the backend (85 tests, 12 test files)
- **TypeScript strict mode** enabled across all packages
- **Centralized error handling** with structured error responses
- **Environment validation** via Zod schema (app fails fast on misconfiguration)
- **CI pipeline:** lint → typecheck → build → test (unit + integration + e2e) with PostgreSQL service

## License

MIT
