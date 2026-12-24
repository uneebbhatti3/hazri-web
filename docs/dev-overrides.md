# Dev overrides

Environment variables that change what the mock layer serves. Set them in `.env.local` and restart `next dev`.
They are for development only.

| Variable          | Values                       | Effect                                                                                                                                 |
| ----------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `MOCK_ROLE`       | a role id, e.g. `accountant` | Shows the app as that role. Default `owner`.                                                                                           |
| `MOCK_SCENARIO`   | `error`, `empty`, `loading`  | `error` makes reads fail, so the route's error state and Retry show; saving a step fails quietly. `empty` is a smaller school profile. |
| `MOCK_NOW`        | `2026-12-14T08:15`           | Moves the mock clock.                                                                                                                  |
| `MOCK_TENANT`     | `new`                        | A school with only an owner: no classes, students, staff, fees or notices. Default is the seeded school.                               |
| `MOCK_ONBOARDING` | `fresh`, `resume`, `done`    | Where a new school starts (needs `MOCK_TENANT=new`). The seeded school has always finished.                                            |

`MOCK_ONBOARDING` values:

- `fresh`: not started. Every app route sends the owner to `/onboarding?step=school`.
- `resume`: in progress at the classes step, with the school step already saved.
- `done`: setup finished, with 10 classes and 20 sections and no people, to check every page of an empty school.

Examples:

- Walk the wizard: `MOCK_TENANT=new MOCK_ONBOARDING=fresh`
- Resume part-way: `MOCK_TENANT=new MOCK_ONBOARDING=resume`
- Check every page of an empty school: `MOCK_TENANT=new MOCK_ONBOARDING=done`
- See that a non-owner never reaches setup: add `MOCK_ROLE=principal`
- See the error state and Retry: `MOCK_TENANT=new MOCK_ONBOARDING=fresh MOCK_SCENARIO=error`

See `docs/mock-contract-onboarding.md`.
