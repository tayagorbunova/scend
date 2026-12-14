# Scend architecture

How the pieces fit together and the decisions behind them. Conventions for writing code live in `AGENTS.md` and `.claude/rules/`.

## Shape

```
apps/web          Next.js App Router: pages, UI, browser and server API clients
apps/api          NestJS REST API: auth, rules, database, files, providers
packages/contracts  Zod schemas and types shared by both apps
```

The API owns every rule and every piece of data. The web app renders and calls the API; it never talks to the database, storage or providers directly. A future mobile app would call the same API.

## Principles

- Domain types, validation and business rules don't live in web-only UI code, so the API stays reusable by another client.
- External providers (background removal, storage) sit behind our own wrappers so they can be replaced.
- The app's own IDs are canonical; nothing depends on a provider's IDs.
- Personal photos are private by default and never become shared catalog images.
- Fragrances a user adds stay private to that user.
- Every endpoint, module and abstraction has a caller; nothing is built ahead of need.

## Web and API

- **Requests.** The browser calls the API directly, with credentials and CORS limited to the web origin. Server components call the API over HTTP and forward the session cookie. Client components read and write through TanStack Query: queries for reads, mutations for writes. In production, web and API share a site (for example `scend.app` and `api.scend.app`) so the cookie works.
- **API clients.** One `request()` core and one `ApiError` type, with a browser client and a server-only client on top (`src/lib/api/`). The server client forwards cookies; the auth feature's `requestForSessionUser` wraps it and turns a 401 into a redirect to `/login`, because `src/lib` never imports features.
- **Contracts.** `packages/contracts` holds exactly what crosses the wire or must match on both sides, each as a Zod schema with an inferred type. Server-only shapes stay in the API. Plain constants that browser code imports live in modules without Zod, so Zod stays out of the browser bundle. The package ships TypeScript source, checked with `erasableSyntaxOnly` and its own typecheck. Before hosting, either compile it or bundle the API so it is inlined.
- **Validation.** The API validates every request with the contract schemas. API e2e tests parse every response with its schema; the web app doesn't re-parse responses at runtime.
- **Auth.** The API is the security boundary: a global guard requires a session, and Nest's built-in CSRF protection (`enableCsrfProtection`) refuses writes from browsers on other origins, except the web app's. The web app checks the session with one server-only `getSessionUser()` where data is fetched, not in layouts alone. A client watcher on Better Auth's own session state (not TanStack Query) handles sign-out in another tab; a failed background check shows a notice and never unmounts the page.
- **Errors.** The API answers with a stable error `code` and a developer message; the web app maps codes to user-facing text in one place. An `error.tsx` catches failures below its folder, never in its own folder's layout, so the root one covers the data-fetching layouts; a route adds its own only to keep a failure inside its part of the screen. The side panel has its own error and not-found states, so a failing panel never takes down the page.

| Status   | Meaning                                          |
| -------- | ------------------------------------------------ |
| 400      | Invalid input, or a reference the user can't use |
| 401      | No session                                       |
| 403      | Write from another site's page                   |
| 404      | Missing, or belongs to someone else              |
| 409      | Conflicts with the current state                 |
| 413, 415 | File too large, unsupported type                 |
| 429      | Rate or daily limit reached                      |
| 502, 504 | A provider failed or timed out                   |

Database constraint errors are mapped to these codes centrally, never surfacing as 500.

## API

- **Modules.** Feature modules `auth`, `catalog`, `images`, `stamps`; infrastructure modules `config`, `database`, `storage`, `background-removal`. Each module owns its tables and files, and other modules go through its service. The stamps module also owns each stamp's Scend diary and the wear log, so deleting a stamp clears its diary and removes it from its wears in one transaction, and every wear can check that its stamps are the user's own. Controllers stay thin, services hold the rules, and pure logic lives in small tested functions.
- **Config.** One Zod schema for all environment variables, parsed at startup and injected as typed config. A missing or invalid value stops the app with a clear message.
- **Concurrency.** A check and the write it guards run in one transaction, with row locks where two requests could touch the same row. Quotas on paid providers are reserved before the call and released if it fails. Every uniqueness or quota rule has a test that sends requests at the same time.
- **Data model.** Relationships are real columns with foreign keys; JSON columns hold presentation only. A stamp references its picture by `picture_image_id` and its photos through `stamp_photos`, in the order they were added, the way diary entries keep theirs; its `design` JSON holds the colours and the stamp's edge, plus its layers: texts, the frame and where each photo sits, in the same order as `stamp_photos`. Each layer carries a `zIndex` that sets the stacking order. Brands are their own table so private fragrances can reuse a shared brand. A fragrance record is kept minimal.
- **Migrations.** Until the first deployment, one baseline migration is regenerated whenever the schema changes. After that, migrations are incremental and never edited once applied, and changes that delete data run as scripts.

## Web

- **Folders.** `src/app/` contains routing files only (`page`, `layout`, `error`), each rendering a feature. Code lives in `src/features/<feature>/`, and each feature exposes an `index.ts` as its public API, plus a `server.ts` for server-only code, so client code can import the index without pulling in server modules. `src/ui/` is the design system; `src/components/` holds app components shared by several features, such as the stamp thumbnail; `src/lib/` holds cross-cutting code such as the API clients and the route constants.
- **Pages and panels.** The URL's path is the page (the collection, a folder, drafts, Scend of the day), and one `panel` query value is the side panel next to it, such as `/collection/folders/<id>?panel=fragrance/<stamp>/log`. Any panel opens next to any page that has a panel host. Links inside a page keep the open panel (`usePageHref`); the header's page links drop it. Every link is an `AppLink` and every programmatic move goes through `useNavigate`: a change of panel only updates the browser history, with no server request, and a change of page is a Next navigation. A panel reads its data through TanStack queries and waits for it inside the navigation's transition. On a full load, `proxy.ts` passes the `panel` value in a request header, and `PanelPrefetch`, placed around the panel host in each page's layout, loads that panel's data on the server alongside the page's own data, so the first HTML already shows it. Each page keeps its own layout and CSS and places the panel host where its panel goes; the shared shell (`PanelPage`) handles whether a panel is open, click-outside close, focus returning to the opener and the leave guard. Exactly one title exists at a time: a page that can show a panel uses `PageTitle`, which steps aside while the panel shows its own `DocumentTitle`; panels and pages without a panel host (sign-in, Account, errors) use `DocumentTitle`.
- **Adding a panel.** Add its kind to the `Panel` union with its URL value and width in `src/lib/panel/panel.ts`, list the data it needs in `src/lib/panel/panel-data.ts` (and how the server loads it in `features/panels/helpers/load-panel.ts`), and render its component in `features/panels/components/panel-content/`.
- **Import rules,** enforced by ESLint: only `src/ui` imports `react-aria-components`; features import other features only through their `index.ts` or `server.ts`; `src/ui`, `src/lib` and `src/components` never import features; `src/ui` and `src/lib` never import `src/components`; `src/components` imports no server-only code, so client components can use it.

## Stack

| Area               | Choice                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Workspace          | pnpm workspaces, Node.js 24 LTS pinned in the repo                                                          |
| Quality            | ESLint for correctness, Prettier for formatting                                                             |
| Web                | Next.js App Router, React, TypeScript, React Compiler                                                       |
| Client data        | TanStack Query                                                                                              |
| Styling            | CSS Modules; React Aria Components wrapped in `src/ui`                                                      |
| Canvas             | Konva with react-konva                                                                                      |
| Editor state       | Zustand with Immer: one store per open stamp, provided through context; components subscribe with selectors |
| API                | NestJS on Express, REST                                                                                     |
| Validation         | Zod schemas in `@scend/contracts`, NestJS `StandardSchemaValidationPipe`                                    |
| Database           | PostgreSQL with Drizzle ORM and `pg`; Docker Compose locally                                                |
| Search             | PostgreSQL `pg_trgm` over text normalised in the API                                                        |
| Auth               | Better Auth in the API, email and password, data in our database                                            |
| Files              | Cloudflare R2 through the S3 API: private bucket, signed links, uploads through the API                     |
| Images             | sharp in the API: upright, resized, metadata removed, stored as WebP                                        |
| Background removal | Photoroom API when the user asks for it, 20 cutouts per user per 24 hours; originals aren't stored          |
| Tests              | Vitest; Nest testing with Supertest; Storybook stories run by Vitest with the accessibility addon           |
| CI                 | GitHub Actions: checks, tests and build on every PR and push to `main`; advisory, nothing blocks a merge    |

Deliberately not used yet: a monorepo task runner (Turborepo), browser end-to-end tests (Playwright, planned before launch) and OpenAPI clients (shared Zod contracts cover them).

## Open decisions

- Whether a fragrance keeps its concentration.
- Storybook's role, decided with the design system rules.
- Contracts packaging for deployment: compile, or bundle into the API.
- Hosting for the API, database and web app.
