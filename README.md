# AfterGlow Backend

> **Post-hackathon accelerator platform** — one data import, 48 weeks of automated follow-through.

AfterGlow ingests all hackathon data on closing day and runs on autopilot: pulse checks, ghosting guards, milestone nudges, investor digests, and talent matching — zero manual follow-up required.

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [RBAC Permission Matrix](#rbac-permission-matrix)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Lifecycle Engine](#lifecycle-engine)
- [Extending the MVP](#extending-the-mvp)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    NestJS Application                       │
│                                                             │
│  Guards Layer                                               │
│  ┌──────────────┐ ┌─────────────┐ ┌────────────────────┐  │
│  │  JwtAuthGuard│ │  RolesGuard │ │  WorkspaceGuard    │  │
│  │  (global)    │ │  (per-route)│ │  (multi-tenancy)   │  │
│  └──────────────┘ └─────────────┘ └────────────────────┘  │
│                                                             │
│  Feature Modules (Vertical Slices)                          │
│  ┌───────┐ ┌──────────┐ ┌───────┐ ┌──────────┐ ┌───────┐ │
│  │ Auth  │ │Workspaces│ │ Teams │ │ Projects │ │ Users │ │
│  └───────┘ └──────────┘ └───────┘ └──────────┘ └───────┘ │
│  ┌───────────┐ ┌─────────────┐ ┌───────────────────────┐  │
│  │ Lifecycle │ │Notifications│ │      Analytics        │  │
│  │ (48-week) │ │(email + WS) │ │  (radar, heatmap)    │  │
│  └───────────┘ └─────────────┘ └───────────────────────┘  │
│                                                             │
│  Infrastructure                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐ │
│  │TypeORM       │  │Bull Queue    │  │  Redis Cache     │ │
│  │SQLite→Postgres│  │(lifecycle)  │  │  (rate limit)    │ │
│  └──────────────┘  └──────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Key design decisions:**

| Decision | Choice | Rationale |
|---|---|---|
| Architecture | Modular monolith (vertical slices) | Faster MVP; extractable to microservices later |
| Multi-tenancy | `workspace_id` column on every resource | Simple, auditable, no schema-per-tenant complexity |
| Auth | JWT (access + refresh) | Stateless, scalable; no session storage needed |
| Queue | Bull (Redis-backed) | Battle-tested for NestJS; easy dashboard visibility |
| DB (dev) | SQLite via TypeORM | Zero setup locally; swap to Postgres with one env var |
| DB (prod) | PostgreSQL | JSONB, full-text search, connection pooling |

---

## Project Structure

```
src/
├── common/
│   ├── decorators/
│   │   ├── current-user.decorator.ts     # @CurrentUser() → AuthenticatedUser
│   │   ├── public.decorator.ts           # @Public() → skip JWT guard
│   │   ├── roles.decorator.ts            # @Roles(...) → require global roles
│   │   ├── skip-workspace-check.ts       # @SkipWorkspaceCheck() → bypass WorkspaceGuard
│   │   ├── workspace-id.decorator.ts     # @WorkspaceId() → resolved workspace id
│   │   └── workspace-role.decorator.ts   # @WorkspaceRole() → e.g. MENTOR, MANAGER
│   ├── filters/
│   │   └── http-exception.filter.ts      # Normalised JSON error envelope
│   └── guards/
│       ├── jwt-auth.guard.ts             # Wraps Passport JWT; respects @Public()
│       ├── roles.guard.ts                # Checks globalRole from JWT payload
│       └── workspace.guard.ts            # Validates workspace membership per-request
│
├── config/
│   ├── env.config.ts                     # Typed env vars via ConfigService
│   └── typeorm.config.ts                 # SQLite / Postgres DataSource factory
│
├── features/
│   ├── analytics/
│   │   ├── analytics.controller.ts       # GET workspace summary, radar, heatmap
│   │   ├── analytics.module.ts
│   │   └── analytics.service.ts          # Aggregated workspace & platform metrics
│   │
│   ├── auth/
│   │   ├── dto/auth.dto.ts               # RegisterDto, LoginDto, TokenResponseDto
│   │   ├── strategies/jwt.strategy.ts    # Passport JWT strategy + JwtPayload type
│   │   ├── auth.controller.ts            # POST /auth/register|login|refresh
│   │   ├── auth.module.ts
│   │   └── auth.service.ts               # Token generation, bcrypt compare
│   │
│   ├── lifecycle/
│   │   ├── jobs/lifecycle.processor.ts   # Bull processor: PULSE_CHECK, GHOSTING_GUARD …
│   │   ├── lifecycle.controller.ts       # POST admin/lifecycle/:wsId/trigger
│   │   ├── lifecycle.module.ts
│   │   └── lifecycle.scheduler.ts        # @Cron triggers → enqueue Bull jobs
│   │
│   ├── notifications/
│   │   ├── notifications.module.ts
│   │   └── notifications.service.ts      # Email stubs (sendgrid-ready)
│   │
│   ├── projects/
│   │   ├── dto/project.dto.ts
│   │   ├── project.entity.ts             # health_score, milestones, tags
│   │   ├── project-score.entity.ts       # Jury/mentor scoring records
│   │   ├── projects.controller.ts        # Workspace-nested: /workspaces/:id/projects
│   │   ├── projects.module.ts
│   │   └── projects.service.ts           # Workspace-isolation enforced in every query
│   │
│   ├── teams/
│   │   ├── dto/team.dto.ts
│   │   ├── team.entity.ts
│   │   ├── team-member.entity.ts         # pulse tracking, highPotential flag
│   │   ├── teams.controller.ts
│   │   ├── teams.module.ts
│   │   └── teams.service.ts
│   │
│   ├── users/
│   │   ├── user.entity.ts                # globalRole, growthTrack, githubId
│   │   ├── user-knowledge.entity.ts      # tag + level 1-5
│   │   ├── users.controller.ts           # /users/me, /users/talent-scout
│   │   ├── users.module.ts
│   │   └── users.service.ts
│   │
│   └── workspaces/
│       ├── dto/workspace.dto.ts
│       ├── workspace.entity.ts           # slug, settings (JSONB), lifecycle counters
│       ├── workspace-admin.entity.ts     # ORGANIZER | MENTOR | JURY + permissions
│       ├── workspaces.controller.ts
│       ├── workspaces.module.ts
│       └── workspaces.service.ts         # CRUD + admin management + lifecycle helpers
│
├── app.module.ts                         # Root module; global guards/pipes/filters
├── health.controller.ts                  # GET /health (public)
└── main.ts                               # Bootstrap: Swagger, CORS, global prefix
```

---

## Database Schema

```
users
  id uuid PK
  email varchar UNIQUE
  name varchar
  password_hash varchar (excluded from responses)
  role enum(PARTICIPANT,MANAGER,INVESTOR,ADMIN)
  profile_complete_score int
  github_id, github_username, linkedin_id
  growth_track enum(CONTINUE_BUILDING,LOOKING_FOR_JOB,SELL_IDEA,UNDECIDED)
  hiring_intent bool
  last_active_at datetime
  unsubscribed bool

user_knowledge
  id uuid PK
  user_id FK→users
  tag varchar
  level int(1-5)
  source varchar
  UNIQUE(user_id, tag)

workspaces
  id uuid PK
  manager_id FK→users
  name, slug UNIQUE
  start_date, end_date datetime
  status enum(DRAFT,ACTIVE,CLOSED,ARCHIVED)
  settings simple-json    ← maxTeamSize, pulseCheckIntervalDays, etc.
  lifecycle_started_at datetime
  lifecycle_week int

workspace_admins
  id uuid PK
  workspace_id FK→workspaces
  user_id FK→users
  role enum(ORGANIZER,MENTOR,JURY)
  permissions simple-json
  UNIQUE(workspace_id, user_id)

teams
  id uuid PK
  workspace_id FK→workspaces  ← always scoped!
  lead_id FK→users
  name, tagline
  tags simple-json

team_members
  id uuid PK
  team_id FK→teams
  user_id FK→users
  role_type enum(LEAD,DEVELOPER,DESIGNER,DATA_SCIENTIST,BUSINESS,OTHER)
  status enum(ACTIVE,GHOSTED,INACTIVE,EXITED)
  missed_pulse_checks int
  last_pulse_at datetime
  high_potential bool
  intro_opt_in bool
  UNIQUE(team_id, user_id)

projects
  id uuid PK
  workspace_id FK→workspaces  ← always scoped!
  team_id FK→teams UNIQUE     ← one project per team
  title, description, category
  github_repo, demo_url, deck_url, devpost_url
  status enum(DRAFT,SUBMITTED,UNDER_REVIEW,ACCEPTED,REJECTED)
  exit_status enum(ONGOING,PIVOTED,ACQUIRED,SHUT_DOWN,FUNDRAISING)
  health_score real            ← weighted composite 0-100
  health_components simple-json ← jury/mentor/github/presentation/milestone
  milestones simple-json       ← [{id,title,dueWeek,completedAt,resourceUrls}]
  current_milestone_index int

project_scores
  id uuid PK
  project_id FK→projects
  scorer_id FK→users
  score_type enum(JURY,MENTOR,PRESENTATION)
  score real(0-100)
  feedback varchar
  UNIQUE(project_id, scorer_id, score_type)
```

---

## RBAC Permission Matrix

### Global Roles (in JWT payload)

| Action | PARTICIPANT | MANAGER | INVESTOR | ADMIN |
|---|:---:|:---:|:---:|:---:|
| Register / login | ✅ | ✅ | ✅ | ✅ |
| View own profile | ✅ | ✅ | ✅ | ✅ |
| Create workspace | ❌ | ✅ | ❌ | ✅ |
| List workspaces | ✅ | ✅ | ✅ | ✅ |
| Access talent scout | ❌ | ✅ | ✅ | ✅ |
| View platform stats | ❌ | ❌ | ❌ | ✅ |
| Trigger lifecycle jobs | ❌ | ✅ | ❌ | ✅ |

### Workspace Roles (in `workspace_admins` table)

| Action | PARTICIPANT | MENTOR | JURY | ORGANIZER | MANAGER |
|---|:---:|:---:|:---:|:---:|:---:|
| Create team | ✅ | ❌ | ❌ | ✅ | ✅ |
| View all teams | own | ✅ | ❌ | ✅ | ✅ |
| Create project | ✅ | ❌ | ❌ | ✅ | ✅ |
| Submit project | ✅ | ❌ | ❌ | ✅ | ✅ |
| Score project | ❌ | ✅ | ✅ | ✅ | ✅ |
| Add workspace admin | ❌ | ❌ | ❌ | ❌ | ✅ |
| Export data | ❌ | ❌ | ❌ | ✅ | ✅ |
| Activate / close workspace | ❌ | ❌ | ❌ | ❌ | ✅ |
| View talent radar | ❌ | ✅ | ❌ | ✅ | ✅ |

---

## API Reference

Base path: `/api/v1`  
Swagger UI: `http://localhost:3000/api/docs`

### Auth
```
POST   /auth/register          Create account → tokens
POST   /auth/login             Login → tokens
POST   /auth/refresh           Refresh access token
```

### Users
```
GET    /users/me               Own profile
PATCH  /users/me               Update profile / growth track
GET    /users/me/knowledge     List skill tags
POST   /users/me/knowledge     Add / update a skill tag
DELETE /users/me/knowledge/:tag
GET    /users/talent-scout     Filter participants by tags (MANAGER/INVESTOR)
GET    /users/:id              Public profile
```

### Workspaces
```
POST   /workspaces             Create (MANAGER+)
GET    /workspaces             List (filterable by status/search)
GET    /workspaces/:id
GET    /workspaces/by-slug/:slug
PATCH  /workspaces/:id         Update (manager only)
POST   /workspaces/:id/activate
POST   /workspaces/:id/close
GET    /workspaces/:id/admins
POST   /workspaces/:id/admins  Add admin (ORGANIZER/MENTOR/JURY)
DELETE /workspaces/:id/admins/:userId
```

### Teams  *(workspace-scoped)*
```
POST   /workspaces/:wid/teams
GET    /workspaces/:wid/teams
GET    /workspaces/:wid/teams/:tid
PATCH  /workspaces/:wid/teams/:tid
DELETE /workspaces/:wid/teams/:tid
POST   /workspaces/:wid/teams/:tid/members
PATCH  /workspaces/:wid/teams/:tid/members/:uid/role
DELETE /workspaces/:wid/teams/:tid/members/:uid
```

### Projects  *(workspace-scoped)*
```
POST   /workspaces/:wid/projects
GET    /workspaces/:wid/projects       ?status&category&search
GET    /workspaces/:wid/projects/:pid
PATCH  /workspaces/:wid/projects/:pid
POST   /workspaces/:wid/projects/:pid/submit
POST   /workspaces/:wid/projects/:pid/score    (JURY/MENTOR)
GET    /workspaces/:wid/projects/:pid/scores
POST   /workspaces/:wid/projects/:pid/roadmap  (AI, mocked in MVP)
```

### Analytics
```
GET    /analytics/workspaces/:wid/summary
GET    /analytics/workspaces/:wid/project-radar   ?minHealthScore&category&limit
GET    /analytics/workspaces/:wid/ecosystem-heatmap
GET    /analytics/workspaces/:wid/talent-radar    (MANAGER/INVESTOR)
GET    /analytics/platform                         (ADMIN)
```

### Lifecycle (Admin)
```
POST   /admin/lifecycle/workspaces/:wid/trigger   { jobType: PULSE_CHECK | ... }
```

### Health
```
GET    /health   → { status: "ok", timestamp, version }
```

---

## Getting Started

### Option A – Local (SQLite, no Docker)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# → set JWT_SECRET to a long random string

# 3. Create data directory (SQLite database location)
mkdir -p data

# 4. Start in dev mode (hot-reload)
npm run start:dev

# API:     http://localhost:3000/api/v1
# Swagger: http://localhost:3000/api/docs
```

> **Note:** Bull queues require Redis. For local dev without Redis, comment out `BullModule` in `app.module.ts` and `LifecycleModule`. Cron jobs will still be defined but queue operations will fail gracefully.

### Option B – Docker Compose (full stack)

```bash
# Start API + Postgres + Redis + Bull dashboard
docker compose up -d

# Watch logs
docker compose logs -f api

# API:           http://localhost:3000/api/v1
# Swagger:       http://localhost:3000/api/docs
# Bull dashboard: http://localhost:3001
# Postgres:       localhost:5432
```

### Quick smoke test

```bash
# 1. Register a manager
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"mgr@test.com","name":"Manager","password":"password123","role":"MANAGER"}'

# 2. Login → copy accessToken
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"mgr@test.com","password":"password123"}'

# 3. Create a workspace (replace TOKEN)
curl -X POST http://localhost:3000/api/v1/workspaces \
  -H 'Authorization: Bearer TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"name":"HackLondon 2025","slug":"hacklondon-2025","startDate":"2025-03-01T09:00:00Z","endDate":"2025-03-02T18:00:00Z"}'
```

---

## Environment Variables

See `.env.example` for the full list. Critical ones:

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | Set to `production` to disable Swagger and enable strict CORS |
| `JWT_SECRET` | `CHANGE_ME` | **Must be changed in production** |
| `DATABASE_DRIVER` | `sqlite` | `sqlite` or `postgres` |
| `REDIS_HOST` | `localhost` | Required for lifecycle Bull queues |
| `LLM_PROVIDER` | `mock` | `mock`, `openai`, or `anthropic` |

---

## Lifecycle Engine

The 48-week engine runs automatically once a workspace is **activated**:

```
Week 0       → Organizer calls POST /workspaces/:id/activate
               lifecycleStartedAt = now, lifecycleWeek = 0

Every Monday → PULSE_CHECK  → email all active participants
               MILESTONE_CHECK → flag due milestones, drop resources
               WEEK_ADVANCE → lifecycleWeek++

Monday +1hr  → GHOSTING_GUARD → missedPulseChecks++; GHOSTED after 2 misses

1st of month → INVESTOR_DIGEST → aggregate health scores → email followers
```

To manually trigger any job (useful during onboarding or testing):

```bash
curl -X POST http://localhost:3000/api/v1/admin/lifecycle/workspaces/WORKSPACE_ID/trigger \
  -H 'Authorization: Bearer MANAGER_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"jobType":"PULSE_CHECK"}'
```

Available job types: `PULSE_CHECK`, `GHOSTING_GUARD`, `MILESTONE_CHECK`, `WEEK_ADVANCE`, `INVESTOR_DIGEST`

---

## Extending the MVP

The codebase is designed for incremental addition. Here's the roadmap:

| Feature | Location | Notes |
|---|---|---|
| Real email delivery | `notifications.service.ts` | Swap `_sendEmail` stub for `@sendgrid/mail` |
| LLM roadmap generation | `projects.service.ts:generateRoadmap()` | Replace `mockGenerateMilestones()` with OpenAI/Anthropic call |
| GitHub OAuth | Add `passport-github2` strategy | Follow same pattern as `jwt.strategy.ts` |
| WebSocket notifications | Add `@nestjs/websockets` gateway | `NotificationsGateway` broadcasting to room per `workspaceId` |
| Investor Follow table | New entity + feature module | `investor_follows(investor_id, project_id)` |
| Badge issuance | New `badges` feature module | JWT-signed or optional on-chain via EAS |
| Rate limiting | `@nestjs/throttler` | `ThrottlerGuard` in `common/guards/` |
| Data ingestion (Devpost) | New `ingestion` feature module | Webhook receiver + idempotent upsert pipeline |
| Postgres migration | `.env.local` only | Set `DATABASE_DRIVER=postgres` — no code changes needed |
#   a f t e r g l o w  
 