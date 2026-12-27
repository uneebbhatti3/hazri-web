# Onboarding mock contract

The guided setup a new school owner goes through after signing up. It turns an account with no school into a working
one: the school profile, the classes and sections, and optional invitations. The API replaces `src/lib/mock/onboarding*.ts`.

The page is `/onboarding`. The step is the `?step=` search param: `school`, `academic`, `team`, `review`, and `done`
for the success screen. There are no `/onboarding/...` routes.

## Steps

| Step       | Required | Writes on completion                                                                |
| ---------- | -------- | ----------------------------------------------------------------------------------- |
| `school`   | yes      | School profile `identity` and `contact`, through `updateSection`                    |
| `academic` | yes      | School profile `academic`, and the classes and sections, through the Classes module |
| `team`     | no       | Invited accounts, through `inviteUser`. Nothing is sent                             |
| `review`   | -        | Creates the school (`complete`)                                                     |

There is no fees step: the school model has no fee structure (tuition is a generated weight, not data the owner sets).
It will be added when the Fees module has one. `?step=fees` is refused like any unknown step.

## Types (`onboarding-shared.ts`)

- `OnboardingState`: `status` (`not_started` | `in_progress` | `completed`), `step`, `steps` (per step: `not_started`,
  `in_progress`, `completed`, `skipped`), `drafts` (`school`, `academic`, `team`), `startedAt`, `completedAt`,
  `completedBy`, `result`.
- Drafts use the real types: `SchoolDraft` is the School profile's `Identity` and `Contact`; `AcademicDraft` is its
  `Academic` plus `sections` (1 to 4 for every class) and `overrides` (by class name).
- `planClasses(draft)` gives the classes: names `Class 1` to `Class 12` (the Classes module's own), plus `Nursery`
  and `Prep` when the pre-school level is on. `countsOf(plan)` is the "10 classes, 20 sections" count.

## Client methods (`onboarding.ts`)

All check `school.setup`; anyone else gets `null` or `{ ok: false, error: "forbidden" }`.

| Method                                      | Result                                                           |
| ------------------------------------------- | ---------------------------------------------------------------- |
| `getState(role)`                            | `OnboardingState` or `null`                                      |
| `saveStep(role, {step, mode, draft, next})` | `{ ok, state }` or `{ ok: false, error, errors? }`               |
| `previewClasses(draft)`                     | `{ plan, classes, sections }`                                    |
| `validateStep(step, draft)`                 | field errors or `null`                                           |
| `complete(role, opts?)`                     | `{ ok, already, result, invitations }` or `{ ok: false, error }` |
| `getStarted(role)`                          | the Get started checklist, derived from the school's data        |

`saveStep` modes: `draft` keeps the answers as typed (no checks), `complete` checks and finishes the step, `skip` leaves
an optional step empty. A step opens when every required step before it is complete (`unlocked`, `guardStep`). Going back is
always allowed. After the school is created, `saveStep` returns `completed`.

`complete` is idempotent: a finished school is returned as it is, and a second call while the first runs waits for it.
It writes the profile, then the classes and sections, then the invitations, then the "School set up" audit event, and
marks the school completed. If any write fails, everything is rolled back, the status stays `in_progress` and the drafts
stay. `opts.failAfter` (`school`, `classes`, `people`) forces that failure in tests. With `MOCK_SCENARIO=error` (development) the creation fails after the classes, and rolls back.

Invitations are accounts in the `invited` state with a link. Nothing is sent: the owner copies the message or opens WhatsApp.

## Get started checklist

Derived on every read, never stored: `profile` (registration, board, bank, signatory, contact and terms are filled; the
logo, Urdu name and year are for later), `teachers` (at least one), `students` (at least one), `principal` (an account
with the principal role), `notice` (at least one). Dismissing the card sets the `hazri_started_dismissed` session cookie;
there is no way to bring it back. The seeded school has all five, so the card never shows there.

## Tenant mode

`MOCK_TENANT=new` serves a school with only an owner: no classes, students, staff, invoices, withdrawals, notices or
attendance, and no school name. `buildSchool` and the seeds of Classes, Notices and the School profile read the flag
(`src/lib/mock/tenant.ts`); every derived figure still comes from the same functions. The default tenant is the seeded
school and is unchanged. See `docs/dev-overrides.md`.

## First-run guard

The `(shell)` layout sends the owner of an unfinished school to `/onboarding?step=<current>`. `/onboarding` sends a
finished school to `/dashboard`, except `?step=done`. Other roles are never redirected, and see a Forbidden state at
`/onboarding`. An unknown, locked or `done` (while unfinished) step goes to the first open step.

## Permission

`school.setup`: the owner only. It is in `RESERVED_PERMISSIONS`, so it cannot be granted to another role.
