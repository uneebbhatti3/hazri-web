# Mock contract: roles and access

The roles page (`/roles`) and everything it enforces run on a mock layer in `src/lib/mock`. The API replaces that layer later without changing the pages.

## Hiding is not security

Hiding a link, a button or a page in the UI does not protect anything. The API must check the same permission on every request. The route guard, the filtered navigation and the guarded server actions only keep the UI honest and give a clear message. When the API exists, each action below maps to one permission check on the server.

## Files

| File                                   | Role                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------ |
| `src/config/permissions.ts`            | The permission keys, the default permissions of each built-in role, `can()`    |
| `src/config/routes.ts`                 | Which permission opens which page (`APP_ROUTES`)                               |
| `src/lib/mock/roles-shared.ts`         | Registry, dependencies, sensitive list, types, `effectiveAccess`               |
| `src/lib/mock/roles-store.ts`          | In-memory store: roles, permissions, accounts, invitations, audit log          |
| `src/lib/mock/roles.ts`                | Async client the features call. Reads and changes                              |
| `src/lib/mock/access.ts`               | `sessionAccess()`: the signed-in role's permissions, resolved once per request |
| `src/features/(app)/roles`             | The page, views, sheet and dialogs                                             |
| `src/components/(app)/route-guard.tsx` | Forbidden state and the guard for any page                                     |

## Outside the roles feature

- `permissions.ts`: new keys `staff.view_salary`, `roles.view`, `roles.manage`, `users.view`, `users.manage`, `audit.view`. Owner has all. Principal has none of the owner-only keys.
- `routes.ts`, `nav-main.tsx`, `app-sidebar.tsx`, `dashboard-layout.tsx`, the shell `layout.tsx`: the navigation shows only pages the role can open, and the guard shows Forbidden for the rest.
- `dashboard/page.tsx`: a custom role gets a minimal home with links to its pages.
- Staff: salary shows when the role has `staff.view_salary`. Ending employment deactivates the person's login. The profile Overview shows login status and, for the owner, "Invite to app".

## Permission rules

- Every permission other than a module's view permission needs that module's view permission. Allowing one allows what it needs. Removing a view permission removes what depends on it.
- `attendance.edit_past` also needs `attendance.mark`.
- Reserved, owner only, never given to another role: `staff.view_salary`, `roles.view`, `roles.manage`, `users.view`, `users.manage`, `audit.view`, `notices.target_by_dues`.
- Sensitive, a change that grants one needs an explicit confirmation: `students.view_sensitive`, `students.withdraw`, `attendance.edit_past`, `fees.adjust`, `fees.cancel_challan`, `fees.void_receipt`, `fees.view_staff_breakdown`, `exams.correct_marks`, `exams.unpublish`, `staff.manage`, `staff.view_salary`, `notices.target_by_dues`, `notices.view_read_status`, `notices.export_recipients`.
- Owner, Student and Parent cannot be edited. Principal, Teacher and Accountant can be, and can be reset to default.
- A custom role sees data of the whole school. Data scope is not editable.

## Notices permissions

Added with the notices page (`docs/mock-contract-notices.md`): `notices.create`, `notices.update`, `notices.publish`, `notices.delete`, `notices.target_by_dues`, `notices.view_read_status`, `notices.export_recipients`. `notices.send` stays as it was; Owner and Principal still hold it.

- Every system role has `notices.view`, so every role can read the notices addressed to it.
- Owner has all of them. Principal has all except `notices.target_by_dues`, which is owner only (it targets parents by what they owe).
- Teacher, Accountant, Student and Parent have none of the manage keys, so they see the reader board and never the manager layout.
- A custom role needs `notices.create` to get the manager layout. Without it the role is a reader (its audience group is "other staff").

## Accounts

- One account per person, one email per account.
- Adding a staff member does not create an account. The owner invites them.
- An invitation lasts 7 days. Renewing it makes the old link stop working.
- The school keeps at least one active owner. Making someone an owner needs an acknowledgement.
- Deactivating keeps the record and history. The person can be reactivated.
- An invitation is never sent from the mock. The owner copies the message or opens WhatsApp.

## Audit log

Append only. Every change above writes an event: who, when, what, and for permission changes the keys added and removed. Events cannot be edited or deleted.

## Page URL

`/roles?view=roles|matrix|people|activity`, `role=<id>`, `perm=<key>`, `q`, `roleFilter`, `status`, `flag`, `staff`, `sort`, `dir`, `page`, `pageSize`, `invite=1`, and for the matrix `module`, `sensitive`, `differ`, `mq`. People and activity are filtered, sorted and paged on the server.

## Dev switches

`MOCK_ROLE=owner|principal|teacher|accountant|student|parent|front_desk`, `MOCK_SCENARIO=error|empty|loading`, `MOCK_NOW`.

## School profile keys

| Key                          | Sensitive | Requires                   | Default roles    |
| ---------------------------- | --------- | -------------------------- | ---------------- |
| `school.view`                | no        |                            | Owner, Principal |
| `school.update`              | no        | `school.view`              | Owner            |
| `school.view_registration`   | yes       | `school.view`              | Owner, Principal |
| `school.update_registration` | yes       | `school.view_registration` | Owner            |
| `school.view_bank`           | yes       | `school.view`              | Owner            |
| `school.update_bank`         | yes       | `school.view_bank`         | Owner            |
| `school.setup`               | no        |                            | Owner (reserved) |

The Accountant has no bank key on purpose: challans print the bank details through `getChallanHeader`, which needs only `fees.view`. The Principal has no `fees.view`, so cannot print challans. `school.setup` lets the owner run onboarding and is in `RESERVED_PERMISSIONS`: it cannot be granted to another role. See `docs/mock-contract-school.md` and `docs/mock-contract-onboarding.md`.
