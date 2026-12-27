# Architecture

## Layers

```
component  ->  hook  ->  service  ->  apiClient  ->  hazri-api
(UI)          (TanStack   (Axios,      (one          (NestJS)
               Query)      plain fn)    instance)
```

- **Components** render UI and call hooks. They never import services or Axios.
- **Hooks** wrap a service with `useQuery` or `useMutation`, and own query keys (`hooks/keys.ts`) and cache invalidation.
- **Services** are plain async functions that call the API and return typed data. No React.
- **`lib/api/client.ts`** is the only Axios instance. `lib/api/generated/` holds types generated from the API's OpenAPI spec (`npm run api:types`).

## Folders

| Path                                 | Purpose                                                                                                                                                                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/[locale]/(marketing)`       | Public landing site                                                                                                                                                                                                 |
| `src/app/[locale]/(app)`             | The product. Everything behind or leading to sign-in lives here                                                                                                                                                     |
| `src/app/[locale]/(app)/(auth)`      | Login and signup, plain centred layout, no session guard                                                                                                                                                            |
| `src/app/[locale]/(app)/(protected)` | Logged-in shell with the session guard. Role sections are added here                                                                                                                                                |
| `src/features/<name>`                | One folder per module (marketing site features). Product features live in `src/features/(app)/<name>`; product UI shared across pages in `src/components/(app)`: components, hooks, services, schemas, types, utils |
| `src/components/ui`                  | shadcn components. The only source of UI primitives                                                                                                                                                                 |
| `src/components/layout`              | Sidebar, header, language switcher                                                                                                                                                                                  |
| `src/lib/mock`                       | The shared mock school (students, staff, classes, fees) the dashboard and the classes page read, until the API exists                                                                                               |
| `src/lib`, `src/config`              | Shared helpers, API client, validated env, brand config                                                                                                                                                             |
| `src/i18n`, `messages/`              | Locale routing and translation files                                                                                                                                                                                |
| `e2e/` (later)                       | Playwright tests                                                                                                                                                                                                    |

## Feature rules

- Code outside a feature imports only from `@/features/<name>` or `@/features/(app)/<name>` (its `index.ts`). ESLint blocks deep imports.
- Inside a feature use relative imports.
- A feature never reaches into another feature's internals. Shared code goes in `src/components`, `src/lib` or `src/hooks`.
- Forms: react-hook-form with a Zod schema in `schemas/`.

## Adding a feature

1. Create `src/features/<name>/{components,hooks,services,schemas,types,utils}`.
2. Write the service, then the hook, then the component.
3. Export the public pieces from `src/features/<name>/index.ts`.
4. Add a page in `src/app/[locale]/...` that composes it.

## Urdu and RTL

- English is the default and lives at `/`. Urdu lives at `/ur`. Add locales in `src/i18n/routing.ts`.
- `<html lang dir>` is set in the locale layout from `getDirection()`.
- Use logical Tailwind classes: `ms-4` not `ml-4`, `ps-` not `pl-`, `text-start` not `text-left`, `start-0` not `left-0`.
- Icons that imply direction (arrows, chevrons) must flip in RTL (`rtl:rotate-180`).
- When adding shadcn components, check them for physical left/right classes and convert them. Wrap Radix-based components in Radix's direction provider.
- Dates, numbers and currency go through `next-intl` formatters, never manual string building.
- Have a native speaker review translations before showing them to schools.

## Marketing site

- Pages in `src/app/[locale]/(marketing)` are thin. Each composes one page component from `@/features/marketing`.
- `features/marketing/fixtures` holds fictional sample data for the previews (register, ledger, morning view). Previews keep state in React only. They carry no "sample data" or "preview" labels.
- Client components are limited to the register, ledger, accordion, menus, language switcher and error page. The locale layout sends only their message namespaces to the browser.
- Fonts: Geist (Latin, everything), Noto Naskh Arabic (Urdu body), Noto Nastaliq Urdu (Urdu headings, Urdu pages only).
- Public copy never says or hints that the product is under development, and there is no pilot page (see `AGENTS.md`). Unready pages stay hidden behind `siteFlags` in `src/config/site.ts`.
- Animation uses Motion through `src/components/motion`: `Entrance` (page openings, movement only), `Reveal` (on scroll, never hides server HTML), `Lift` and `ScrollProgress`. All of it respects reduced motion.
- Metadata comes from `src/lib/seo.ts`. Only the production marketing host (`siteConfig.domain`) is indexable; app pages never are.
- Marketing and product pages are served on the same host (`hazri.io`, locally `localhost:3000`). See [Deployment §4, Domains and flow](deployment.md#4-domains-and-flow).

## Data fetching

- Authenticated data is fetched client-side with TanStack Query inside `(app)`.
- Server Components are for marketing and static content. Do not share the Axios instance across requests on the server.
- The API is the authority on access. Route guards in the web app are for UX only.
