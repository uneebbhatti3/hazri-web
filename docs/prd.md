# Hazri: Product Requirements Document (PRD)

|             |                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Status**  | Draft v0.1                                                                                                                                    |
| **Updated** | 2026-12-04                                                                                                                                    |
| **Owners**  | Uneeb, Abdullah                                                                                                                               |
| **Scope**   | The whole platform: web (`hazri-web`), API (`hazri-api`), mobile (`hazri-app`, later)                                                         |
| **Related** | [TRD](trd.md) · [Security](security.md) · [Accessibility](accessibility.md) · [Design system](design-system.md) · [Deployment](deployment.md) |

> Items marked **[Assumption]** are my working proposals and need your confirmation. Items marked **[Open]** are decisions nobody has made yet. Section 14 collects them.

## 1. Summary

Hazri is a multi-tenant school management platform delivered as SaaS. A school signs up on its own, creates its account, sets up classes and staff, and starts running daily operations: attendance, fees, timetable, notices, exams and communication with parents. There is no custom build per school.

The name is the Urdu word for attendance, which is also the feature teachers will use every single day and therefore the one that must be best.

## 2. Problem and opportunity

Small and mid-sized schools typically run on paper registers, spreadsheets and messaging groups. This causes:

- Slow, error-prone attendance and fee records.
- Fee follow-up done by hand, with disputes about what was paid.
- Parents with little visibility into attendance, dues and results.
- Staff who spend time on admin instead of teaching.

**[Assumption]** These pain points hold for the schools we will pilot with. The pilot exists to validate them, not to assume them.

## 3. Vision and product principles

**Vision:** the simplest reliable way to run a school day to day.

1. **Daily-use first.** Attendance and fees must be faster than paper. If they are not, nothing else matters.
2. **Trustworthy money.** Fee records are an append-only ledger. Nothing is silently edited.
3. **Mobile-first for teachers and parents.** Most will use a phone on a mid-range Android device and an uneven connection.
4. **Bilingual by default.** English is the default; every screen works in Urdu with right-to-left layout.
5. **Self-serve.** A principal can start without talking to us.
6. **Safe by construction.** One school can never see another school's data, and parents see only their own children.

## 4. Target customers

**[Assumption]** Pakistan-first. Private schools (roughly 100 to 1,500 students), single campus to a few campuses, with a principal or owner who decides and an accounts or admin clerk who does the daily work.

**Not targeting in V1:** universities and colleges, government school systems, very large school chains with bespoke integration needs, schools outside Pakistan.

## 5. Users and roles

| Role                         | Who                            | Main jobs                                         | V1 access                                |
| ---------------------------- | ------------------------------ | ------------------------------------------------- | ---------------------------------------- |
| **Platform admin**           | Us (Uneeb, Abdullah)           | Support schools, manage plans, investigate issues | Internal tool, every action audited      |
| **School admin / principal** | Owner or principal             | Set up the school, manage staff, see everything   | Full access within their school          |
| **Teacher**                  | Class and subject teachers     | Mark attendance, enter marks, post notices        | Only their assigned classes and subjects |
| **Accounts / fee clerk**     | Accounts staff                 | Create fee plans, collect fees, issue receipts    | Fees module for their school             |
| **Parent / guardian**        | Parent of one or more students | See attendance, dues, results, notices            | Read-only, only their own children       |
| **Student**                  | Older students                 | See timetable, homework, results                  | Read-only, only themselves               |

Permissions are configurable per school (see section 9, RBAC). Librarian and HR roles arrive with their modules.

## 6. Goals and non-goals for V1 (pilot)

**Goals**

- A principal can sign up, create a school and be taking attendance on the same day.
- Attendance for a class of 40 can be marked on a phone in under one minute.
- Fee dues, collections and receipts are accurate and traceable.
- Parents can see attendance, dues and notices without calling the school.
- The product is stable enough for two or three real schools to rely on daily.

**Non-goals**

- Online exams, library, HR and leave, chat, mobile app and transcripts (later phases).
- Online payment gateway integration (record payments manually in V1).
- Custom per-school features or white-labelling.
- Marketplace, e-commerce or third-party app integrations.

## 7. Success metrics

**[Assumption]** Initial targets for the pilot; revise after the first month of real use.

| Metric                    | Definition                                                      | Pilot target               |
| ------------------------- | --------------------------------------------------------------- | -------------------------- |
| Activation                | Schools that mark attendance within 7 days of signing up        | ≥ 70% of onboarded schools |
| Daily attendance coverage | Classes with attendance marked by a set cut-off, on school days | ≥ 90%                      |
| Attendance speed          | Median time to mark a class of 40                               | < 60 seconds               |
| Fee accuracy              | Ledger discrepancies reported by schools                        | 0 unresolved after 7 days  |
| Parent reach              | Parents who log in at least once a month                        | ≥ 40% of linked parents    |
| Reliability               | Uptime during school hours                                      | ≥ 99.5%                    |
| Satisfaction              | Principal would recommend (simple yes/no at 30 days)            | ≥ 80% yes                  |

## 8. Scope and priority

Your original feature list, grouped into phases. **[Assumption]** This ordering is my proposal. It should be checked against the old academy system's sidebar before it is final.

| Priority | Phase        | Modules                                                                                                                                                                                                                                                                                                      |
| -------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **P0**   | 1: Pilot MVP | Auth (admin, teacher, parent, student), school onboarding with principal account, school structure (branch, academic session, class, section), roles and permissions, student management with guardians, staff directory, **attendance**, basic timetable, fees, notices, parent and student read-only views |
| **P1**   | 2: Learning  | Exams and results with report cards, homework, study material, lesson plans, notifications (email and push), reports (student, exam, staff, fee)                                                                                                                                                             |
| **P2**   | 3: Extended  | Online exams, transcripts, library, HR with leave, chat, **mobile app**                                                                                                                                                                                                                                      |
| **P3**   | Later        | Payment gateway, SMS and WhatsApp messaging, timetable auto-generation, multi-campus analytics, subscription self-billing, public API                                                                                                                                                                        |

> Attendance was not on your original list, but it is the product's namesake and the highest-frequency task, so it is P0.

## 9. Functional requirements (Phase 1)

Requirement IDs are stable so tests and tickets can reference them.

### 9.1 Authentication and onboarding (AUTH)

- **AUTH-1** A visitor can sign up with email and password and verify their email.
- **AUTH-2** After verification, the user creates a school and becomes its principal account.
- **AUTH-3** The principal can invite staff and parents by email or link. Invites expire.
- **AUTH-4** Two-factor authentication is mandatory for school admins and platform admins.
- **AUTH-5** Password reset and email change require re-verification.
- **AUTH-6** Users can belong to more than one school (for example a teacher at two schools) and switch between them.

### 9.2 School structure (ORG)

- **ORG-1** A school can have one or more branches. Each branch has academic sessions (years).
- **ORG-2** Within a session the school defines classes and sections, and assigns class teachers and subject teachers.
- **ORG-3** Students are enrolled in a class and section per session. History is preserved when they are promoted.
- **ORG-4** Bulk import of students and guardians from CSV with a clear preview and error report.

### 9.3 Roles and permissions (RBAC)

- **RBAC-1** Each school has default roles (admin, teacher, accounts, parent, student) and can adjust permissions.
- **RBAC-2** Permissions are expressed as `resource:action` (for example `attendance:mark`, `fees:collect`) and scoped (school, branch, class).
- **RBAC-3** Teachers see only their assigned classes. Parents see only linked children.
- **RBAC-4** Role and permission changes are audit-logged.

### 9.4 Students and guardians (STU)

- **STU-1** Create, edit, deactivate and search students. Records are never hard-deleted by users.
- **STU-2** Link one or more guardians to a student, and one guardian to several students (siblings).
- **STU-3** Each student has a roll number unique within the class and session.
- **STU-4** Documents and photos upload to private storage.

### 9.5 Attendance (ATT)

- **ATT-1** A teacher opens a class for a date and sees all students with Present as the default.
- **ATT-2** Statuses: Present, Absent, Late, Leave. Each status shows an icon and text, not colour alone.
- **ATT-3** Marking works with one tap per exception and a "mark all present" shortcut. A class of 40 takes under 60 seconds.
- **ATT-4** Attendance can be edited within a school-configured window. Later edits are audit-logged with who and why.
- **ATT-5** Parents see a child's daily and monthly attendance.
- **ATT-6** Works on slow connections: the screen loads fast and saving retries safely without duplicates.
- **ATT-7** Admins see class-wise and school-wide attendance summaries for a date range.

### 9.6 Fees (FEE)

- **FEE-1** Define fee heads (tuition, admission, transport, exam) and fee plans per class.
- **FEE-2** Generate monthly or term vouchers for a class or the whole school.
- **FEE-3** Record payments (cash, bank deposit, other). Each payment produces a receipt.
- **FEE-4** Concessions, sibling discounts, fines and waivers are explicit ledger entries with a reason and an author.
- **FEE-5** The ledger is append-only. Mistakes are corrected with reversal entries, never by editing history.
- **FEE-6** Money is stored exactly (no floating point) in PKR minor units. Operations are idempotent, so a double click never double-charges.
- **FEE-7** Dues and defaulter lists by class and date, exportable.
- **FEE-8** Parents see dues, history and receipts for their children.

### 9.7 Timetable (TT)

- **TT-1** Admins create periods and assign subject, teacher and room per class and section.
- **TT-2** The system warns on teacher or room clashes.
- **TT-3** Teachers, students and parents see the relevant timetable.

### 9.8 Notices (NOT)

- **NOT-1** Admins and teachers publish notices to the whole school, a class or a section.
- **NOT-2** Notices support text and attachments, and can be scheduled.
- **NOT-3** Recipients see notices in the app. Email delivery arrives in Phase 2.

## 10. Cross-cutting requirements

| Area                 | Requirement                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Multi-tenancy        | A school's data is invisible to every other school, enforced in the database as well as in code ([TRD §5](trd.md)) |
| Localisation         | English default, full Urdu with RTL. Dates, numbers and PKR formatted per locale                                   |
| Accessibility        | WCAG 2.2 AA target ([Accessibility](accessibility.md))                                                             |
| Security and privacy | Student data belongs to minors and is treated as sensitive ([Security](security.md))                               |
| Audit                | Sensitive actions (grades, fees, roles, logins, exports) are logged and cannot be edited                           |
| Data portability     | A school can export its data. We do not hold data hostage                                                          |
| Performance          | Fast on mid-range Android over 4G ([TRD §10](trd.md))                                                              |
| Reliability          | Backups, restore drills and a recovery plan ([Deployment](deployment.md))                                          |

## 11. Key user journeys

1. **Principal starts.** Signs up → verifies email → creates school → adds session, classes and sections → invites teachers → imports students → first attendance the same day.
2. **Teacher marks attendance.** Opens the class on a phone → sees today's list → taps absent students → saves in under a minute.
3. **Accounts clerk collects a fee.** Searches a student → sees dues → records payment → prints or shares a receipt.
4. **Parent checks in.** Logs in → sees the child's attendance and dues → reads a notice.

## 12. Out of scope for V1

Online payments, SMS and WhatsApp, online exams, library, HR and leave, chat, transcripts, a mobile app, white-labelling, and any custom per-school work.

## 13. Assumptions, risks and dependencies

| Risk                                          | Impact                        | Mitigation                                                                    |
| --------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| Two people cannot build the full feature list | Late or unstable pilot        | Strict phases. Phase 1 only until a school uses it daily                      |
| No pilot school yet                           | Building blind                | Secure one or two pilot schools before Phase 1 ends                           |
| Fee logic differs school to school            | Rework                        | Ledger model with flexible fee heads. Validate with the pilot's real vouchers |
| Cross-tenant data leak                        | Loss of trust, legal exposure | Database row-level security plus permanent isolation tests                    |
| Weak connectivity at schools                  | Poor experience               | Light pages, retry-safe saves, consider offline attendance later              |
| Student data is sensitive (minors)            | Legal and reputational        | Data minimisation, access controls, privacy terms with each school            |
| Urdu translation quality                      | Poor adoption                 | Native review with pilot users                                                |

## 14. Open decisions

| #   | Question                                                          | Why it matters                                      |
| --- | ----------------------------------------------------------------- | --------------------------------------------------- |
| 1   | **[Open]** Target country and market beyond Pakistan?             | Currency, fee rules, legal and data laws            |
| 2   | **[Open]** Schools only, or academies and colleges too?           | Structure and terminology                           |
| 3   | **[Open]** Who is the pilot school, and when does it start?       | Sets real deadlines and real data                   |
| 4   | **[Open]** Pricing model (per student, per school, tiers)?        | Billing design and plan limits                      |
| 5   | **[Open]** Do parents and students get accounts in the pilot?     | Decides if parent views are P0 or P1                |
| 6   | **[Open]** Abdullah's role (product, frontend, backend, sales)?   | Ownership and workload                              |
| 7   | **[Open]** Hours per week and a target date for the pilot?        | Realistic scope                                     |
| 8   | **[Open]** Auth library (self-hosted Better Auth or alternative)? | Affects mobile, 2FA and sessions ([TRD §6](trd.md)) |
| 9   | **[Open]** Mobile framework (Expo, Flutter or Kotlin)?            | Only needed before Phase 3                          |
| 10  | **[Open]** Which features from the old academy system survive?    | Confirms the P0 list                                |

## 15. Milestones

No dates yet because the pilot date and weekly hours are open ([Open] 3 and 7).

| Milestone | Outcome                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| M0        | Foundation proven: sign up, create school, invite teacher, admin 2FA, cross-school isolation test, web login. Both repos deploy to staging |
| M1        | Structure, roles, students and attendance usable by one real class                                                                         |
| M2        | Fees ledger, vouchers and receipts working against a real school's data                                                                    |
| M3        | Timetable, notices and parent/student views. **Pilot-ready**                                                                               |
| M4        | Pilot feedback fixes. Phase 2 starts only after daily use                                                                                  |

## 16. Glossary

| Term    | Meaning                                                            |
| ------- | ------------------------------------------------------------------ |
| Tenant  | One school's isolated set of data                                  |
| Session | An academic year                                                   |
| Section | A division of a class (for example 5-A)                            |
| Voucher | A fee request issued to a student for a period                     |
| Ledger  | Append-only list of fee charges, payments, discounts and reversals |
| Hazri   | Attendance                                                         |

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
