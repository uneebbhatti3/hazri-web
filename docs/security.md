# Hazri: Security

|             |                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------ |
| **Status**  | Draft v0.1                                                                                 |
| **Updated** | 2026-12-04                                                                                 |
| **Owners**  | Uneeb                                                                                      |
| **Scope**   | Web, API, database, infrastructure and process                                             |
| **Related** | [TRD](trd.md) · [Deployment](deployment.md) · root `SECURITY.md` (vulnerability reporting) |

Hazri holds data about children, their families and school finances. A single cross-school leak could end the product, so security is a design constraint, not a late hardening phase.

## 1. Principles

1. **Deny by default.** Access exists only when a rule grants it.
2. **Defence in depth.** Authorisation in code, row-level security in the database, tests that prove both.
3. **Least privilege.** Roles, database users, API tokens and CI jobs get only what they need.
4. **Minimise data.** Collect only what a feature needs. Keep it only as long as it is needed.
5. **Everything sensitive is auditable.** Who changed what, when, and why.
6. **Never trust the client.** The web app's route guards are for user experience. The API decides.

## 2. Data classification

| Class            | Examples                                                                                               | Handling                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| **Restricted**   | Student identity and family details, results, fee records, health or special-needs notes, ID documents | Tenant-isolated, access-controlled, audited, encrypted in transit and at rest |
| **Confidential** | Staff HR data, contact details, internal notices, school settings                                      | Role-restricted                                                               |
| **Internal**     | Logs, metrics, non-personal configuration                                                              | No personal data in logs                                                      |
| **Public**       | Marketing site, public documentation                                                                   | No restrictions                                                               |

Do not collect national ID numbers, bank account numbers or card numbers unless a feature genuinely requires them. If a payment gateway is added later, card data goes straight to the gateway and never touches our servers.

## 3. Threat model (top risks)

| Threat                                | Example                                                | Main controls                                                                   |
| ------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| **Cross-tenant data exposure**        | A bug returns another school's students                | RLS with `FORCE`, restricted DB role, composite keys, permanent isolation tests |
| **Broken object-level access (IDOR)** | A parent changes an ID in the URL to see another child | Object-level checks, parent–student link, tests per endpoint                    |
| **Privilege escalation**              | A teacher grants themselves admin                      | Role changes need admin permission, audited, server-side only                   |
| **Account takeover**                  | Credential stuffing, phishing, weak reset flow         | Rate limits, breached-password check, 2FA for admins, safe reset                |
| **Fee or grade tampering**            | Editing a past payment or mark                         | Append-only ledger, reversal entries, edit windows, audit log                   |
| **Departed staff keep access**        | Ex-teacher still sees class lists                      | Immediate deactivation, session revocation, isolation test                      |
| **Malicious upload**                  | Executable or oversized file, stored XSS via SVG       | Type and size allow-list, private bucket, signed URLs, no inline SVG from users |
| **Injection and XSS**                 | Script in a notice body                                | Parameterised queries, output escaping, sanitised rich text, CSP                |
| **CSRF**                              | Another site triggers a state-changing request         | `SameSite` cookies, origin checks, no state changes on `GET`                    |
| **Supply-chain compromise**           | Malicious npm package or GitHub Action                 | Lockfile, `npm ci`, dependency review, pinned and minimal-permission Actions    |
| **Secrets exposure**                  | Key committed to the **public** repository             | Secret scanning and push protection, secrets only in provider dashboards        |
| **Denial of service**                 | Flooding login or export endpoints                     | Rate limits, request size limits, CDN, bounded queries and pagination           |
| **Backup loss or theft**              | Database deleted, backup leaked                        | Off-platform encrypted backups, restore drills, access restricted               |

Revisit this table at each phase boundary and after any incident.

## 4. Authentication

- **Library:** use the maintained auth library chosen in the [TRD](trd.md). Do not write session, hashing or token code by hand.
- **Passwords:** minimum 10 characters, no composition rules, check against a breached-password list, allow paste and password managers. Hash with argon2id or scrypt through the library.
- **2FA:** mandatory (TOTP) for school admins and platform admins, with recovery codes. Offered to everyone else.
- **Sessions:** server-side, `HttpOnly`, `Secure`, `SameSite=Lax`, rotated on login and privilege change, with idle and absolute timeouts, and a "sign out of all devices" action.
- **Login protection:** rate limit per account and per IP, increasing delays, generic error messages ("email or password is incorrect"), no account enumeration on signup or reset.
- **Reset and email change:** short-lived single-use tokens, re-verification of the new address, notification to the old one.
- **Invites:** single-use, expiring, bound to one school and role, revocable.
- **Mobile (later):** short-lived access tokens with rotating refresh tokens stored in the platform secure store.

## 5. Authorisation and tenant isolation

- Every endpoint declares the permission it needs. A missing declaration fails the build or a test, it does not default to open.
- Permissions are `resource:action` with a scope (school, branch, class). See [PRD §9.3](prd.md).
- Teachers see only assigned classes. Parents see only linked students. Students see only themselves.
- Tenant isolation details, the restricted database role and the transaction pattern are in [TRD §5](trd.md).
- **Platform admin** access to a school's data uses time-limited, reason-recorded impersonation and writes to the audit log. There is no silent bypass.
- Isolation, IDOR and role tests run on every pull request and are never deleted.

## 6. File uploads

- Allow-list of types (images, PDF, common office documents) and maximum sizes. Check the real content type, not just the extension.
- Store in a private bucket under `school_id/`. Serve through short-lived signed URLs. Never serve user uploads from the application's own origin.
- Do not render user-supplied SVG inline. Re-encode images on upload where practical.
- Add antivirus scanning before any feature that lets users share files with each other at scale (study material, chat).
- Generate random storage names. Never trust the uploaded filename.

## 7. Web application hardening

| Area                    | Requirement                                                                                                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transport               | HTTPS everywhere, HSTS with a long max-age once stable                                                                                                                                                                       |
| Cookies                 | `HttpOnly`, `Secure`, `SameSite=Lax`; separate cookie names per environment                                                                                                                                                  |
| Content Security Policy | Start with a strict policy in report-only mode, then enforce. Nonce-based CSP forces dynamic rendering, so choose the approach using Next's CSP guide in `node_modules/next/dist/docs/app/guides/content-security-policy.md` |
| Other headers           | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` (or an allow-list), a restrictive `Permissions-Policy`                                                       |
| XSS                     | React escapes by default. Do not use `dangerouslySetInnerHTML` with user content. Sanitise any rich text on the server and again before render                                                                               |
| Open redirects          | Redirect only to known paths or allow-listed hosts                                                                                                                                                                           |
| Forms                   | Validate with Zod on the client for usability and again on the API for security                                                                                                                                              |
| Environment variables   | Anything prefixed `NEXT_PUBLIC_` is public. No secrets there, ever                                                                                                                                                           |
| Third-party scripts     | None by default. Each addition needs a reason and a CSP entry                                                                                                                                                                |
| Error pages             | No stack traces or internal messages to users                                                                                                                                                                                |

## 8. API hardening

- Validate and whitelist all input. Reject unknown fields. Cap body size and page size.
- Parameterised queries only. Any raw SQL uses bound parameters, never string concatenation.
- Rate limits globally, tighter on authentication, reset, invites, exports and search.
- Explicit CORS allow-list with credentials. No `*`.
- Idempotency keys on payments and creates.
- Do not expose internal IDs, stack traces or database errors. Return problem-details errors with stable codes.
- Health endpoints reveal nothing sensitive.
- Export endpoints are permission-gated, rate-limited and audited.

## 9. Secrets and supply chain

The repository is **public**, so assume anything committed is permanently exposed.

- Enable GitHub **secret scanning and push protection** and Dependabot alerts and updates.
- Secrets live only in the hosting providers' environment settings (Vercel, Render, Neon, GitHub Actions secrets). Never in the repository, `.env` files that are committed, screenshots or chat.
- Separate secrets per environment. Production values are never used in preview or staging.
- Rotate secrets on staff change, suspected exposure and at a regular interval. Keep a short rotation checklist.
- Use `npm ci` in CI, review lockfile changes, avoid unnecessary dependencies, and prefer well-maintained packages.
- GitHub Actions: least-privilege `permissions` (the workflow already sets `contents: read`), pin third-party actions to a full commit SHA before launch, and never run untrusted pull-request code with secrets.
- Branch rulesets prevent direct pushes and force pushes to `main` and `integration` ([git-workflow.md](git-workflow.md)).
- Protect the accounts that control everything: GitHub, Vercel, Render, Neon, Cloudflare, Hostinger and the email provider each need 2FA and a long-lived owner email. Use at least two owners where the provider allows it.

## 10. Logging and audit

- **Audit log (business):** logins and failures, password and 2FA changes, role and permission changes, attendance edits after the window, fee adjustments and reversals, exports, impersonation. Append-only, with actor, school, time, request ID and reason.
- **Technical logs:** structured, with request ID and tenant ID. **No** passwords, tokens, session IDs, full card or ID numbers, or student names and contact details.
- **Retention:** keep audit records long enough to resolve disputes (for example 12 months or more, decided with schools). Keep technical logs for a shorter, defined period.
- Alert on repeated failed logins, unusual export volume and permission changes.

## 11. Privacy and children's data

- Students are minors. The school is the **data controller** and Hazri is the **processor**. Each school accepts terms that say so, and that define retention and deletion.
- Be able to export and delete a school's data on request, and to correct a student's record.
- Collect the minimum. Mark optional fields as optional. Avoid sensitive categories unless needed.
- Maintain a public list of sub-processors (hosting, database, storage, email) and notify schools of changes.
- Data location: note where each provider stores data. Be able to tell a school.
- **Legal:** Pakistan's data-protection legislation has been evolving. Confirm the current position, and any requirements for children's data, with a lawyer before the pilot. If you serve other countries later, their rules (for example GDPR) apply to their users.
- Publish a plain-language privacy policy and terms before any real school signs up.

## 12. Incident response

| Severity | Meaning                                                   | Target response        |
| -------- | --------------------------------------------------------- | ---------------------- |
| **SEV1** | Confirmed cross-tenant exposure, data breach, full outage | Immediately, all hands |
| **SEV2** | Major feature down, suspected exposure                    | Within 1 hour          |
| **SEV3** | Degraded or limited issue                                 | Within 1 working day   |

Steps: **Detect → Contain** (revoke sessions and keys, disable the affected feature) **→ Assess** (what data, which schools) **→ Notify** affected schools promptly and honestly, and any regulator if required **→ Fix → Review** (blameless write-up with prevention actions). Keep a contact list and a rotation checklist ready before you need them.

## 13. Pre-release security checklist

- [ ] Isolation and role tests pass in CI
- [ ] New endpoints declare permissions and have object-level tests
- [ ] No secrets in the diff or in `NEXT_PUBLIC_*`
- [ ] Dependency audit reviewed (`npm audit`, Dependabot)
- [ ] New inputs validated server-side, new outputs escaped
- [ ] New sensitive actions are audit-logged
- [ ] Staging used synthetic data only
- [ ] Rollback path known

Before the **public launch**: an external penetration test or at least a structured review of authentication, authorisation and tenant isolation.

## 14. Responsibilities

| Area                            | Owner                              |
| ------------------------------- | ---------------------------------- |
| Application and tenant security | Uneeb                              |
| Account and access hygiene      | Uneeb and Abdullah                 |
| Incident lead                   | **[Open]** decide before the pilot |
| Privacy terms and legal review  | **[Open]** external lawyer         |

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
