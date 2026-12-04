# Hazri: Technical Requirements Document (TRD)

|             |                                                                         |
| ----------- | ----------------------------------------------------------------------- |
| **Status**  | Draft v0.1                                                              |
| **Updated** | 2026-12-04                                                              |
| **Owners**  | Uneeb                                                                   |
| **Scope**   | Whole platform. Web specifics are in [architecture.md](architecture.md) |
| **Related** | [PRD](prd.md) · [Security](security.md) · [Deployment](deployment.md)   |

Items marked **Decided** were confirmed by you. **Proposed** means my recommendation, not yet confirmed. **Open** means undecided.

## 1. Architecture overview

```
                  ┌────────────────────────── Vercel ───────────────────────────┐
 Browser ───────► │  hazri-web  (Next.js, App Router, English + Urdu RTL)        │
 (hazri.io)       └───────────────────────────────┬──────────────────────────────┘
                                                  │ HTTPS, cookie session, REST + OpenAPI
 Mobile app ──────────────────────────────────────┤  (later: hazri-app)
                                                  ▼
                  ┌────────────────────────── Render ───────────────────────────┐
                  │  hazri-api  (NestJS modular monolith)   api.hazri.io        │
                  │  ├─ HTTP API (guards, validation, tenant context)           │
                  │  └─ Worker (bulk jobs, email)  ── later: Redis + BullMQ     │
                  └──────┬───────────────────┬──────────────────┬───────────────┘
                         ▼                   ▼                  ▼
                  PostgreSQL (Neon)   Object storage (R2)   Email provider
                  row-level security  private bucket        transactional
```

| Component         | Technology                                               | Status   |
| ----------------- | -------------------------------------------------------- | -------- |
| Web               | Next.js 16 (App Router), TypeScript, Tailwind, shadcn/ui | Decided  |
| API               | NestJS, modular monolith, REST, OpenAPI                  | Decided  |
| ORM and database  | Prisma 7, PostgreSQL on Neon                             | Decided  |
| Local development | Docker (Postgres, Mailpit)                               | Decided  |
| Web hosting       | Vercel                                                   | Decided  |
| API hosting       | Render                                                   | Proposed |
| Object storage    | Cloudflare R2                                            | Proposed |
| Background jobs   | BullMQ with Redis, introduced when needed                | Proposed |
| Email             | Transactional provider (Resend or Postmark)              | Open     |
| Auth              | Self-hosted Better Auth                                  | Proposed |
| Mobile            | React Native (Expo), Flutter or Kotlin                   | Open     |

Use **Prisma 7**: pin `prisma@7` and `@prisma/client@7`, because a newer major release was the npm default at the time of writing and lacks features this design depends on. Read the v7 documentation, not the latest.

## 2. Repositories

Three independent repositories: `hazri-web`, `hazri-api`, `hazri-app` (later). The API's OpenAPI spec is the **contract**. The web and mobile apps generate typed clients from it (`npm run api:types` in `hazri-web`), so a breaking API change fails type-checking instead of failing in production. Prisma and database credentials exist only in `hazri-api`.

## 3. API design

- **Style:** REST with JSON, versioned under `/v1`. OpenAPI is generated from NestJS decorators and published at `/docs-json`.
- **Validation:** every request body, query and parameter is validated at the edge (class-validator or Zod). Reject unknown fields.
- **Errors:** RFC 9457 problem details (`application/problem+json`) with a stable `code` the frontend maps to translated messages.
- **Pagination:** cursor-based for lists that grow (students, ledger entries, audit log). Offset only for small admin lists.
- **Idempotency:** mutating endpoints that move money or create records accept an `Idempotency-Key` header. Replays return the original result.
- **Rate limiting:** global defaults, stricter on login, password reset, invites and exports.
- **Request IDs:** every request gets an ID, logged and returned in a header for support.
- **Time:** timestamps are UTC ISO 8601. School-local dates (attendance days) are stored as dates in the school's time zone.
- **CORS:** explicit allow-list of web origins, with credentials.

## 4. Module layout (hazri-api)

One NestJS module per domain, mirroring the web `features/` folders:

`auth`, `schools` (tenants, branches, sessions), `academics` (classes, sections, subjects), `people` (students, guardians, staff), `attendance`, `timetable`, `fees`, `notices`, `files`, `audit`, then later `exams`, `homework`, `library`, `hr`, `chat`, `notifications`.

Rules: a module exposes services through its public interface, never its repository. Cross-module calls go through services. Database access for tenant data always goes through the tenant-scoped transaction in section 5.

## 5. Multi-tenancy

**Decided:** a shared database with a `school_id` on every tenant table, protected by PostgreSQL row-level security (RLS).

**Hierarchy:** Organisation → Branch → Academic session → Class → Section.

### 5.1 Why RLS in addition to code checks

Application-level filtering fails silently the day someone forgets a `where` clause. RLS makes the database refuse cross-tenant reads and writes. It is a second lock, not a replacement for authorisation in code.

### 5.2 Rules

1. **Restricted app role.** The API connects as a non-superuser role with `NOBYPASSRLS`. The Docker default user is a superuser and bypasses RLS, so create the role explicitly (on Neon too).
2. **`FORCE ROW LEVEL SECURITY`** on every tenant table, so even the table owner is subject to policies.
3. **Separate migration role** that owns the tables. Migrations run as that role, the API runs as the restricted one.
4. **Composite keys.** Foreign keys include `school_id` where a child belongs to a tenant, so a row cannot point at another school's parent.
5. **Verify membership first.** Before opening a tenant transaction, check that the authenticated user belongs to that school. RLS protects data, it does not authenticate.

```sql
-- Run once, as the owner role
CREATE ROLE hazri_app LOGIN PASSWORD '<from secret store>' NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO hazri_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO hazri_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO hazri_app;

-- Per tenant table (added in a migration created with --create-only)
ALTER TABLE student ENABLE ROW LEVEL SECURITY;
ALTER TABLE student FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON student
  USING      (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid)
  WITH CHECK (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);
```

`NULLIF(..., '')` matters: after a transaction-local `set_config`, a reused pooled connection returns an empty string, not `NULL`, and casting `''` to a UUID raises an error.

### 5.3 The tenant transaction

All tenant queries run inside one interactive transaction that sets the tenant first and uses only `tx`:

```ts
async withTenant<T>(
  schoolId: string,
  run: (tx: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
  return this.prisma.$transaction(
    async (tx) => {
      // 'true' = local to this transaction; safe behind pooled connections
      await tx.$executeRaw`SELECT set_config('app.school_id', ${schoolId}, true)`;
      return run(tx);
    },
    { maxWait: 2_000, timeout: 5_000 },
  );
}
```

- Every query for tenant data goes through `tx`. A query on the root client runs outside the transaction and outside the tenant context.
- Keep transactions short. Bulk work (report cards, imports, vouchers for a whole school) runs in a worker, in batches.
- Row locks use parameterised raw SQL (`SELECT ... FOR UPDATE`) inside the transaction.
- **Do not** use the Prisma client-extension RLS example: it can issue queries outside an interactive transaction.
- Add RLS SQL to migrations with `prisma migrate dev --create-only`, then edit the SQL file.

### 5.4 Isolation tests (permanent)

A test suite creates two schools and proves: school A cannot read, update or delete school B's rows; a missing tenant context returns zero rows; inserting a row with another school's `school_id` fails; a removed teacher loses access immediately. These run in CI against a real Postgres and are never deleted.

## 6. Authentication and authorisation

**Proposed:** self-hosted Better Auth, so user data stays in our database and we avoid per-user pricing. **Open** until confirmed ([PRD §14](prd.md)).

- **Session:** server-side session in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie. The recommended setup is a host-only cookie on the web origin, with the browser reaching the API through a same-origin proxy ([Deployment §4](deployment.md)). A token flow is added for the mobile app.
- **Passwords:** hashed with a modern memory-hard algorithm (argon2id or scrypt) through the auth library. Never custom crypto.
- **2FA:** mandatory for school admins and platform admins (TOTP). Optional for others.
- **Invites:** single-use, expiring tokens. Accepting an invite binds the user to one school and role.
- **Authorisation:** deny by default. Guards check `permission` strings (`resource:action`) plus scope (school, branch, class). Object-level checks prevent reading another student's record by guessing an ID.
- **Parents** are linked to specific students. Their queries are filtered through that link, not by role alone.
- **Platform admin access** to a school is an explicit, time-limited, audited impersonation, never a hidden bypass.

## 7. Data model principles

- UUIDs for primary keys. Created/updated timestamps on every table.
- **Soft deactivation** for people and structure. No user-facing hard deletes of student or financial records.
- **Audit log** table, append-only, written in the same transaction as the change.
- **Fees ledger:** append-only entries (charge, payment, discount, fine, waiver, reversal). Balances are derived by summing, never stored as the source of truth. Money is an integer in minor units (paisa) or `Decimal`, never `float`. Each entry has an author, a reason and an idempotency key. Corrections are reversal entries.
- **Attendance:** one row per student per date (and per period if added later), unique on `(school_id, student_id, date)`.
- **Roll numbers:** unique per class and session.
- **Time zones:** school-local dates for attendance and fees, UTC for event times.

## 8. Files and media

Private object storage. Uploads go through the API (size and type validated), files are stored under `school_id/…` and served by short-lived signed URLs. Images are resized on upload. Antivirus scanning is a later hardening step ([Security §6](security.md)).

## 9. Background jobs and notifications

Phase 1 needs little more than email. A simple worker process shares the codebase. When bulk fee vouchers, report cards or imports grow, introduce Redis with BullMQ: retries, backoff, a dead-letter queue and idempotent handlers. SMS and WhatsApp are later and need provider and cost decisions.

## 10. Non-functional requirements

**Proposed** targets for the pilot; revise with real measurements.

| Area             | Target                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Scale assumption | 50 schools, up to ~1,000 students each, ~5,000 concurrent users at peak (school morning) |
| API latency      | p95 under 300 ms for reads, under 800 ms for writes (excluding bulk jobs)                |
| Web speed        | LCP under 2.5 s on a mid-range Android phone over 4G; initial JS kept small              |
| Availability     | 99.5% during school hours (about 07:00 to 16:00 local) in the pilot                      |
| Recovery         | RPO ≤ 24 h with off-platform backups (tighter with Neon history), RTO ≤ 4 h              |
| Security         | See [Security](security.md)                                                              |
| Accessibility    | WCAG 2.2 AA, see [Accessibility](accessibility.md)                                       |
| Browser support  | Last two versions of Chrome, Edge, Safari, Firefox, Samsung Internet; Android WebView    |
| Localisation     | English default, Urdu RTL, PKR and local dates                                           |

## 11. Observability

- **Errors:** Sentry on web and API, with school and user IDs attached (never names or contact details).
- **Logs:** structured JSON with request ID and tenant ID. No personal data or secrets in logs.
- **Metrics and uptime:** an external uptime check on web and API health endpoints, and alerts on error rate and latency.
- **Audit:** business audit trail is separate from technical logs.

## 12. Testing strategy

| Level         | What                                                                                | Where                             |
| ------------- | ----------------------------------------------------------------------------------- | --------------------------------- |
| Unit          | Pure logic: fee calculation, permissions, date handling                             | Both repos                        |
| Integration   | NestJS modules against a real Postgres in Docker, including **RLS isolation**       | `hazri-api`, in CI                |
| Contract      | OpenAPI spec snapshot, generated types compile in the web app                       | CI                                |
| End to end    | Core journeys (sign up, create school, mark attendance, record fee) with Playwright | `hazri-web/e2e`, in CI            |
| Accessibility | axe checks on key pages and manual keyboard pass                                    | [Accessibility](accessibility.md) |
| Load          | A simple script against staging before the pilot                                    | Manual                            |

Never mock the database for tenancy or fee logic.

## 13. Decision log

| #   | Decision                                                 | Status   | Notes                              |
| --- | -------------------------------------------------------- | -------- | ---------------------------------- |
| 1   | Shared database with RLS, `school_id` everywhere         | Decided  | Section 5                          |
| 2   | Next.js, NestJS, Prisma 7, PostgreSQL, Docker, Neon      | Decided  |                                    |
| 3   | Three repositories, OpenAPI as the contract              | Decided  |                                    |
| 4   | English default, Urdu with RTL across the product        | Decided  |                                    |
| 5   | Git flow `feat/*` → `integration` → `main`               | Decided  | [git-workflow.md](git-workflow.md) |
| 6   | Auth: Better Auth self-hosted                            | Proposed |                                    |
| 7   | API on Render, files on R2                               | Proposed |                                    |
| 8   | Cursor pagination, problem+json errors, idempotency keys | Proposed |                                    |
| 9   | Mobile framework                                         | Open     | Not needed before Phase 3          |

Record each new significant decision here, with the date and the reason.

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
