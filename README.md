# Scend

A personal fragrance journal. A pnpm workspace with a Next.js web app (`apps/web`), a NestJS API (`apps/api`) and shared contracts (`packages/contracts`). How the pieces fit together is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Prerequisites

- Node.js 24.12 or a later 24.x release (see `.nvmrc`)
- pnpm 12; it downloads and uses the exact version pinned in `devEngines` in `package.json`
- Docker, for the local PostgreSQL database

## Setup

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm --dir apps/web exec playwright install --only-shell chromium
```

The last command downloads the headless Chromium that runs the Storybook stories as tests.

Set `BETTER_AUTH_SECRET` in `apps/api/.env` to a random value, for example the output of `openssl rand -base64 32`, `PHOTOROOM_API_KEY` to a Photoroom API key (a sandbox key is free and enough for development), and the four `R2_*` values to a private Cloudflare R2 bucket and an API token for it. The shared fragrance catalog lives in the private repo `tayagorbunova/scend-catalog`. If you have access, clone it next to this repo; `CATALOG_DIR` in `apps/api/.env` points to it, relative to `apps/api`. Then create the tables, add the catalog and start everything:

```bash
docker compose up -d
pnpm --dir apps/api db:migrate
pnpm --dir apps/api db:seed
pnpm dev
```

`pnpm dev` starts the database container and runs the web app on `http://localhost:3000` and the API on `http://localhost:3001`.

## Scripts

| Script         | What it does                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`     | Starts the database, then the web app and the API together                                                     |
| `pnpm dev:web` | Starts only the web app                                                                                        |
| `pnpm dev:api` | Starts only the API, in watch mode                                                                             |
| `pnpm build`   | Builds every app                                                                                               |
| `pnpm check`   | Runs everything that must pass before a change is done: format, lint, typecheck, tests and the dead-code check |
| `pnpm format`  | Formats every file with Prettier                                                                               |

The API's tests need the database container running. Each run rebuilds the `scend_test` database from the migrations; set `TEST_DATABASE_URL` to use another server, but the database must still be named `scend_test`.

Storybook shows every `src/ui` component with one story per state: `pnpm --dir apps/web storybook` opens it on `http://localhost:6006`. `pnpm check` runs each story as a test in headless Chromium, with an accessibility check.

## API environment

Set in `apps/api/.env`. The API checks them at startup and refuses to start with a list of anything missing or invalid.

| Variable               | Required | Description                                                                                                        |
| ---------------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`         | Yes      | PostgreSQL connection URL, including the database name                                                             |
| `WEB_ORIGIN`           | Yes      | Origin of the web app, such as `http://localhost:3000`; the only origin allowed to call the API from a browser     |
| `BETTER_AUTH_URL`      | Yes      | Origin of the API itself, such as `http://localhost:3001`                                                          |
| `BETTER_AUTH_SECRET`   | Yes      | At least 32 random characters; signs session cookies                                                               |
| `PHOTOROOM_API_KEY`    | Yes      | Photoroom API key for background removal; sandbox keys (`sandbox_…`) are free but watermark results                |
| `R2_ENDPOINT`          | Yes      | S3 API endpoint of the Cloudflare account, such as `https://<account-id>.r2.cloudflarestorage.com`; must use HTTPS |
| `R2_BUCKET`            | Yes      | Private R2 bucket for photos and stamp pictures                                                                    |
| `R2_ACCESS_KEY_ID`     | Yes      | Access key of an R2 API token with Object Read & Write on that bucket                                              |
| `R2_SECRET_ACCESS_KEY` | Yes      | Secret of that token                                                                                               |
| `PORT`                 | No       | Port the API listens on; defaults to `3001`                                                                        |

In production, `WEB_ORIGIN` and `BETTER_AUTH_URL` must use HTTPS.

## Web environment

Set in `apps/web/.env.local`.

| Variable              | Required | Description                                                          |
| --------------------- | -------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Yes      | Origin of the API, such as `http://localhost:3001`; sent to browsers |
