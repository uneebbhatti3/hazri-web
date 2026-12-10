# Hazri documentation

| Document                             | What it answers                                                         | Status    |
| ------------------------------------ | ----------------------------------------------------------------------- | --------- |
| [prd.md](prd.md)                     | What we are building, for whom, in which phases, and what is still open | Draft 0.1 |
| [trd.md](trd.md)                     | How the platform is built: architecture, tenancy, API, data, NFRs       | Draft 0.1 |
| [architecture.md](architecture.md)   | How the web app is organised: folders, layering, Urdu/RTL rules         | Current   |
| [design-system.md](design-system.md) | Colours, type, components, content and the Urdu glossary                | Draft 0.1 |
| [accessibility.md](accessibility.md) | WCAG 2.2 AA target, RTL specifics, checks and definition of done        | Draft 0.1 |
| [security.md](security.md)           | Threat model, authentication, tenant isolation, privacy, incidents      | Draft 0.1 |
| [deployment.md](deployment.md)       | Environments, CI/CD, domains, backups, monitoring, launch checklist     | Draft 0.1 |
| [git-workflow.md](git-workflow.md)   | Branches, merge strategy and local hooks                                | Current   |
| [auth-api.md](auth-api.md)           | How the web app signs users up and in through the Hazri API             | Current   |

## How to use these documents

- **Platform-wide documents** (PRD, TRD, security, deployment) are kept in `hazri-web/docs` for now, because it is the first repository. When `hazri-api` exists, either move them to a dedicated `hazri-docs` repository or keep one canonical copy and link to it. Never keep two diverging copies.
- **Open decisions** are marked **[Open]**. Resolve them in the document that owns them and note the date in its change log.
- **Proposed** means a recommendation that has not been confirmed yet.
- Update the relevant document **in the same pull request** as the change that makes it out of date.
- Significant technical decisions are recorded in the TRD decision log (section 13).
