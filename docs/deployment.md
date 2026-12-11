# Hazri: Deployment and Operations

|             |                                                                              |
| ----------- | ---------------------------------------------------------------------------- |
| **Status**  | Draft v0.1                                                                   |
| **Updated** | 2026-12-04                                                                   |
| **Owners**  | Uneeb                                                                        |
| **Scope**   | Web, API, database, domains, CI/CD, backups, monitoring                      |
| **Related** | [TRD](trd.md) · [Security](security.md) · [git-workflow.md](git-workflow.md) |

Providers marked **Decided** were confirmed by you. **Proposed** means my recommendation. Check each provider's current plan limits and prices before committing, because they change.

## 1. Environments

| Environment    | Branch / trigger            | Web                          | API                                   | Database               | Data               |
| -------------- | --------------------------- | ---------------------------- | ------------------------------------- | ---------------------- | ------------------ |
| **Local**      | your machine                | `localhost:3000`             | `localhost:8000`                      | Docker Postgres        | Seed data          |
| **Preview**    | every `feat/*` pull request | Vercel preview URL (private) | Staging API, through the proxy (§4.2) | Neon `staging` branch  | **Synthetic only** |
| **Staging**    | `integration`               | `staging.hazri.io`           | `api.staging.hazri.io`                | Neon `staging` branch  | **Synthetic only** |
| **Production** | `main`                      | `hazri.io`                   | `api.hazri.io`                        | Neon production branch | Real school data   |

- **Previews are private** (enable Vercel Deployment Protection) and use the staging API with synthetic data. With the same-origin proxy in §4.2 this needs no CORS exception. If you choose direct cross-origin calls instead, previews cannot use the API, because that would require wildcard CORS, which we do not allow.
- **Staging uses synthetic data only.** Never copy production data into staging. Reset staging from the schema plus a seed script.
- Staging and production share nothing: separate API service, database branch, secrets, cookie names and storage buckets.

## 2. Services

| Concern           | Service                             | Status   | Notes                                                                                                |
| ----------------- | ----------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| Web hosting       | Vercel                              | Decided  | Production branch `main`. Hobby is non-commercial, so a paid plan is needed for a commercial product |
| API hosting       | Render web service (+ worker later) | Proposed | Use an always-on paid instance. Free instances sleep when idle                                       |
| Database          | Neon PostgreSQL                     | Decided  | Production and staging as separate branches or projects                                              |
| Object storage    | Cloudflare R2, private buckets      | Proposed | One bucket per environment, plus a separate bucket for backups                                       |
| Email (sending)   | Transactional provider              | Open     | Needs SPF, DKIM and DMARC on the hazri.io domain                                                     |
| Error tracking    | Sentry                              | Proposed | Separate projects for web and API                                                                    |
| Uptime monitoring | An external uptime service          | Proposed | Checks `hazri.io` and `api.hazri.io/health`                                                          |
| Domain registrar  | Hostinger                           | Decided  | `hazri.io`                                                                                           |
| Redis (later)     | Managed Redis for BullMQ            | Proposed | Only when background jobs need it                                                                    |

## 3. CI/CD

```
feat/* ──PR──► integration ──PR──► main
  │              │                  │
  CI (Quality,   CI again,          CI again,
  Branch flow)   deploys STAGING    deploys PRODUCTION
```

### 3.1 Web (`hazri-web`)

- GitHub Actions (`.github/workflows/ci.yml`) runs **Branch flow** and **Quality** (format check, lint, typecheck, build) on every pull request into `integration` or `main`.
- Branch rulesets require both checks and a pull request before merging, so only code that passed CI can reach `integration` or `main`. Vercel's Git integration then deploys: `integration` to staging, `main` to production.
- Assign `staging.hazri.io` to the `integration` branch in Vercel's domain settings.
- Optional: use Vercel's Ignored Build Step to skip building branches that are not pull requests, to save build minutes.

### 3.2 API (`hazri-api`)

- The same branch flow and CI checks (lint, typecheck, unit and integration tests with a real Postgres service container, and the **tenant isolation tests**).
- Two Render services: `hazri-api-staging` tracks `integration`, `hazri-api-production` tracks `main`.
- Configure Render to deploy **only after CI checks pass** (its auto-deploy option for checks), so a failing branch never reaches a running service.
- **Migrations** run as a pre-deploy step with `prisma migrate deploy`, using the direct (non-pooled) connection and the owner role. If your Render plan has no pre-deploy command, run migrations from a protected GitHub Actions job instead. Never run `prisma migrate dev` against staging or production.
- Health endpoint `GET /health` (shallow) and `GET /health/ready` (checks the database) for the platform and the uptime monitor.

### 3.3 Database migrations (expand and contract)

Deployments overlap: for a short time the old code runs against the new schema. So:

1. **Expand:** add new columns or tables as nullable or with defaults. Deploy.
2. **Migrate:** backfill data (in a job, in batches).
3. **Switch:** deploy code that uses the new shape.
4. **Contract:** remove the old column in a later release, after nothing reads it.

Never ship a destructive migration in the same release as the code change that stops using the data. Migrations are forward-only. Roll back by deploying a fix, not by reversing the schema. Every migration that adds a tenant table includes its RLS policy ([TRD §5](trd.md)).

## 4. Domains, DNS and cookies

### 4.1 Hostnames

| Hostname               | Points to               | Purpose                                         |
| ---------------------- | ----------------------- | ----------------------------------------------- |
| `hazri.io`             | Vercel (production)     | Marketing site and web app                      |
| `www.hazri.io`         | Redirect to `hazri.io`  | Convenience                                     |
| `api.hazri.io`         | Render (production API) | API for the mobile app and server-to-server use |
| `staging.hazri.io`     | Vercel (`integration`)  | Staging web                                     |
| `api.staging.hazri.io` | Render (staging API)    | Staging API                                     |

DNS is managed in Hostinger's DNS zone for `hazri.io`. Copy the exact record values that Vercel and Render show when you add each domain. Do not guess them. Keep Hostinger's nameservers unless you later move DNS to Cloudflare. There is no app subdomain and no per-school subdomain: the marketing site and the product are both served from `hazri.io`.

### 4.2 How the browser reaches the API

**Recommended: same-origin proxy.** The browser calls `/api/...` on the web origin, and Next.js rewrites those requests to the API origin on the server side.

- The session cookie is `HttpOnly`, `Secure`, `SameSite=Lax` and **host-only** on `hazri.io` (no `Domain` attribute), and can use the `__Host-` prefix. Staging and production cookies can never leak to each other, because the hostnames differ.
- **No CORS** is needed for the web app, and `proxy.ts` can see the cookie to redirect signed-out users.
- The API still serves the mobile app directly at `api.hazri.io` with token authentication.
- Large uploads should go straight to R2 using signed URLs, not through the proxy. Check the request size and timeout limits of your Vercel plan.

**Alternative: direct cross-origin calls** from the browser to `api.hazri.io`. This needs an exact CORS allow-list, cookies with `Domain=.hazri.io`, and distinct cookie names per environment because a production cookie would also be sent to the staging subdomains.

Switching to the recommended option is a small change to the scaffold: set the browser API base URL to `/api`, add a `rewrites()` entry to `next.config.ts` that reads a server-only `API_ORIGIN`, and relax the `z.url()` check on `NEXT_PUBLIC_API_URL` in `src/config/env.ts`.

## 5. Environment variables and secrets

Secrets live **only** in the providers' dashboards (Vercel, Render, GitHub Actions secrets, Neon, Cloudflare). They are never committed, and each environment has its own values. `NEXT_PUBLIC_*` variables are public by definition.

### Web (Vercel)

| Variable                          | Scope          | Production             | Preview / staging              |
| --------------------------------- | -------------- | ---------------------- | ------------------------------ |
| `NEXT_PUBLIC_SITE_URL`            | public         | `https://hazri.io`     | `https://staging.hazri.io`     |
| `NEXT_PUBLIC_API_URL`             | public         | `/api` or API URL      | `/api` or staging API URL      |
| `API_ORIGIN`                      | server only    | `https://api.hazri.io` | `https://api.staging.hazri.io` |
| `SENTRY_DSN`, `SENTRY_AUTH_TOKEN` | server / build | web project            | staging project                |

### API (Render)

| Variable                                                                 | Notes                                                                              |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `NODE_ENV`, `PORT`                                                       | Standard                                                                           |
| `DATABASE_URL`                                                           | Pooled Neon host, **restricted `hazri_app` role** (subject to RLS)                 |
| `DATABASE_URL_UNPOOLED`                                                  | Direct Neon host, **owner/migration role**. Used only by Prisma CLI and migrations |
| `AUTH_SECRET`                                                            | Long random value, unique per environment                                          |
| `WEB_ORIGIN`                                                             | Allowed web origin (only needed for direct cross-origin calls and email links)     |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Per environment, least-privilege token                                             |
| `EMAIL_API_KEY`, `EMAIL_FROM`                                            | Transactional email provider                                                       |
| `SENTRY_DSN`                                                             | API project                                                                        |
| `REDIS_URL`                                                              | Added when background jobs arrive                                                  |

Validate every variable at startup (Zod) and fail fast on anything missing. Keep `.env.example` files in each repository in sync.

## 6. Database operations

- **Roles:** an owner role runs migrations. The restricted `hazri_app` role (`NOBYPASSRLS`) serves the API ([TRD §5](trd.md)). Create the app role with SQL on Neon, because dashboard roles may carry elevated privileges.
- **Connections:** the pooled host for the running API, the direct host for the Prisma CLI. Keep transactions short.
- **Branches:** production is the default branch. Staging is a separate branch or project, reset from schema plus seed. Do not create staging by copying production.
- **Access:** nobody works directly in the production database as a routine. Support tasks go through audited application features. Break-glass access is logged and reviewed.
- **Version:** use the same PostgreSQL major version locally as Neon runs.

## 7. Backups and disaster recovery

| Layer                       | What                                                                                     | Retention (proposed)                         |
| --------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------- |
| Neon point-in-time history  | Restore to a moment in the past after a bad deploy or deletion                           | Depends on plan, **verify** (7 days assumed) |
| Off-platform logical backup | Nightly `pg_dump`, **encrypted** before upload to a separate R2 bucket, restricted token | 14 daily, 8 weekly, 6 monthly                |
| Object storage              | Versioning or a periodic copy of the files bucket                                        | 30 days                                      |
| Configuration               | Provider settings and env var **names** documented here (values stay in the dashboards)  | Always current                               |

Run the nightly backup as a scheduled job (a Render cron job, or a scheduled GitHub Actions workflow with repository secrets). The backup credentials can write to the backup bucket but cannot delete from it.

**Targets (from the TRD):** recovery point objective 24 hours or better, recovery time objective 4 hours.

**Restore drill, every quarter:** restore the latest backup into a scratch database, run the tenant isolation tests and a few sanity queries against it, and record how long it took. An untested backup is only a hope.

**Recovery runbook (outline):**

1. Declare the incident and stop writes if data is being damaged ([Security §12](security.md)).
2. Choose the restore point (Neon history for recent damage, off-platform dump otherwise).
3. Restore to a new database, verify, then repoint the API's connection strings.
4. Tell affected schools what was lost and when service returned.

## 8. Releases and rollback

- **Cadence:** ship small and often. Avoid production releases during school hours (roughly 07:00 to 15:00 Pakistan time on school days). Prefer evening or weekend windows for anything risky.
- **Release:** merge `integration` into `main` with a merge commit, tag it `vMAJOR.MINOR.PATCH`, and write short release notes from the conventional commit messages.
- **Verify after deploy:** open the health endpoints, sign in as a test school, mark one attendance record, check Sentry for new errors.
- **Rollback web:** promote the previous deployment in Vercel (instant rollback).
- **Rollback API:** redeploy the previous commit in Render. Because migrations are expand-and-contract, the previous code still works with the new schema.
- **Database:** forward fix, or point-in-time restore for data damage.
- **Feature flags:** for risky features, ship dark behind a simple per-school flag.

## 9. Monitoring and alerts

| Signal                        | Tool            | Alert when                                                |
| ----------------------------- | --------------- | --------------------------------------------------------- |
| Uptime of web and `/health`   | External uptime | Down for 2 consecutive checks                             |
| Error rate and new exceptions | Sentry          | New issue in production, spike in error rate              |
| API latency                   | Sentry/logs     | p95 above the TRD target for 10 minutes                   |
| Database health               | Neon dashboard  | Connection exhaustion, storage near limit                 |
| Failed backups                | Job status      | Any failure, or no backup in 26 hours                     |
| Security events               | Audit log       | Repeated failed logins, permission changes, large exports |

Send alerts to a channel you actually read (email and a phone notification). Document who responds. Add a public status page once real schools depend on the service.

## 10. Email and domain setup

1. Create the mailboxes and aliases: `hello@`, `support@`, `security@`, `accessibility@`, `dmarc@`, plus a sending-only `no-reply@`. (`security@` is referenced in the repository's `SECURITY.md`.)
2. Add the email provider's **SPF** and **DKIM** records to the Hostinger DNS zone.
3. Publish a **DMARC** record starting at `p=none` with reports sent to `dmarc@hazri.io`. Move to `quarantine` once reports look clean.
4. Send test emails to Gmail and Outlook and check they land in the inbox, with authentication passing.
5. Use a distinct sending subdomain if you later send marketing email, so it cannot harm transactional deliverability.

## 11. Local development

`hazri-api` ships a `docker-compose.yml` along these lines:

```yaml
services:
  postgres:
    image: postgres:17 # match the major version used on Neon
    environment:
      POSTGRES_USER: hazri_owner
      POSTGRES_PASSWORD: hazri_owner
      POSTGRES_DB: hazri
    ports: ["5432:5432"]
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./docker/init-app-role.sql:/docker-entrypoint-initdb.d/10-app-role.sql:ro
  mailpit:
    image: axllent/mailpit
    ports: ["1025:1025", "8025:8025"] # SMTP and web UI
volumes:
  pgdata:
```

`init-app-role.sql` creates the restricted `hazri_app` role with `NOSUPERUSER NOBYPASSRLS`, as in [TRD §5](trd.md). The Docker default user is a superuser and **bypasses RLS**, so tests must connect as `hazri_app` or they prove nothing.

Typical start: `docker compose up -d`, apply migrations as the owner, start the API on port 4000, then start the web app (`npm run dev`) with `.env.local` pointing at it.

## 12. Launch checklist

**Before the pilot**

- [ ] Branch rulesets on `main` and `integration` in every repository
- [ ] Secret scanning, push protection and Dependabot enabled
- [ ] 2FA on every account that controls infrastructure, with two owners where possible
- [ ] Staging mirrors production and is reset from synthetic data
- [ ] Production and staging secrets are different
- [ ] Backups running, **and one restore drill completed**
- [ ] Uptime, error and backup alerts reach a person
- [ ] Email authentication passes (SPF, DKIM, DMARC)
- [ ] Privacy policy and terms published, and reviewed by a lawyer ([Security §11](security.md))
- [ ] Isolation tests green in CI
- [ ] Paid plans in place where free tiers forbid commercial use or sleep

**Before the public launch**

- [ ] External security review or penetration test
- [ ] Load test on staging at the planned scale
- [ ] Accessibility checks passed ([Accessibility](accessibility.md))
- [ ] Support contact, status page and incident contacts ready

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
