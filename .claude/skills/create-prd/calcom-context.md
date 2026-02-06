# Cal.com Product & Architecture Context

Reference material for generating Cal.com PRDs. Use this to ensure PRDs are grounded in Cal.com's actual product, architecture, and conventions.

## Core Product Concepts

- **Event Types**: Templates for bookable meetings (duration, location, availability). The fundamental unit of scheduling.
- **Bookings**: Instances of scheduled meetings created from event types.
- **Availability Schedules**: Define when a user is bookable (days, hours, timezone). Multiple schedules can exist per user.
- **Teams**: Groups of users who can share event types and have round-robin or collective scheduling.
- **Organizations**: Multi-team structures with shared branding, SSO, and admin controls (Enterprise).
- **Workflows**: Automated actions triggered by booking events (reminders, follow-ups, webhooks).
- **Apps/Integrations**: Calendar sync (Google, Outlook, Apple), video (Cal Video, Zoom, Google Meet), payments (Stripe), CRM, and more. Managed via the App Store.
- **Webhooks**: Event notifications for external integrations.
- **Managed Users (Platform)**: White-label scheduling for B2B platforms using Cal.com's API v2.

## Architecture Layers

Cal.com follows a layered architecture. PRDs should map changes to these layers:

```
Browser → Next.js App Router → tRPC Router → Service → Repository → Prisma → PostgreSQL
```

| Layer | Location | Purpose |
|-------|----------|---------|
| **Web App** | `apps/web/` | Next.js application, App Router, page components, modules |
| **Web Modules** | `apps/web/modules/` | Feature-specific UI code (views, components, hooks) |
| **tRPC Routers** | `packages/trpc/server/routers/` | API layer — input validation, auth, orchestration |
| **Services** | `packages/features/` | Business logic, feature code |
| **Repositories** | `packages/features/*/repositories/` | Data access patterns (Prisma queries with `select`) |
| **Prisma Schema** | `packages/prisma/schema.prisma` | Database models, enums, relations |
| **Shared UI** | `packages/ui/` | Reusable UI components (buttons, dialogs, forms) |
| **Shared Lib** | `packages/lib/` | Utilities, helpers, constants |
| **API v2** | `apps/api/v2/` | REST API for platform/external integrations |
| **App Store** | `packages/app-store/` | Third-party app integrations |

## Key Directories

```
apps/web/app/                              # Next.js App Router pages
apps/web/modules/                          # Feature modules (UI)
apps/web/modules/event-types/              # Event type management
apps/web/modules/bookings/                 # Booking management
apps/web/modules/onboarding/               # Onboarding flows
apps/web/modules/settings/                 # User/team/org settings
apps/web/public/static/locales/en/         # Translation files
packages/trpc/server/routers/viewer/       # User-facing tRPC routers
packages/trpc/server/routers/viewer/eventTypes/  # Event type API
packages/trpc/server/routers/viewer/bookings/    # Bookings API
packages/trpc/server/routers/viewer/workflows/   # Workflows API
packages/features/                         # Feature business logic
packages/features/ee/                      # Enterprise-only features
packages/prisma/                           # DB schema and migrations
packages/prisma/schema.prisma              # The schema file
```

## Tech Stack Summary

| Technology | Usage |
|-----------|-------|
| Next.js 13+ | App Router, SSR, API routes |
| TypeScript | Strict mode, all code |
| PostgreSQL | Primary database |
| Prisma | ORM — always use `select`, never `include` |
| tRPC | Type-safe API — routers in `packages/trpc/` |
| NextAuth.js | Authentication |
| Tailwind CSS | Styling |
| Vitest | Unit + integration tests |
| Playwright | E2E tests |
| next-i18next | Internationalization |
| Zustand | Client-side state management |
| Zod | Schema validation (tRPC inputs/outputs) |
| Biome | Linting and formatting |

## Cal.com-Specific PRD Requirements

Every Cal.com PRD Technical Scope section should address these:

### Feature Flags
- All new features ship behind a feature flag
- Flag naming: kebab-case descriptive name
- Default: `off`
- Rollout phases: internal → percentage → GA

### i18n (Internationalization)
- All UI strings must be translation keys in `apps/web/public/static/locales/en/common.json`
- Never hardcode user-facing strings
- Estimate the number of new translation keys

### Self-Hosted Considerations
- Cal.com is open source — self-hosted deployments must be considered
- Features must work without cloud-only services (or gracefully degrade)
- Prisma migrations must be non-breaking (nullable new fields, no backfill requirements)
- Document any new environment variables needed

### PR Size Limits
- Each PR: <500 lines changed, <10 files
- Break implementations into incremental, reviewable PRs
- Each PR should be independently mergeable (no broken intermediate states)

### API v2 Impact
- Consider whether the feature needs REST API endpoints in `apps/api/v2/`
- Platform/managed users may need access to new functionality
- API v2 imports must go through `@calcom/platform-libraries` (not direct imports)

### Prisma Conventions
- Always use `select` (never `include`) in queries
- New fields should be nullable or have defaults to avoid breaking migrations
- Never expose `credential.key` in any query

### Error Handling
- Use `TRPCError` in tRPC routers
- Use `ErrorWithCode` in services, repositories, and utilities
- Descriptive error messages with context

### Testing Expectations
- Unit tests for business logic and state machines
- Integration tests for tRPC procedures
- E2E tests for user-facing flows
- Use `TZ=UTC` for time-sensitive tests
