# Scend

A personal perfume journal. A pnpm workspace with a Next.js web app (`apps/web`), a NestJS API (`apps/api`) and shared contracts (`packages/contracts`). How the pieces fit together is in [ARCHITECTURE.md](ARCHITECTURE.md).

## Prerequisites

- Node.js 24 (see `.nvmrc`)
- pnpm 12 (`corepack enable` picks up the version in `package.json`)
- Docker, for the local PostgreSQL database

## Setup

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm dev
```

`pnpm dev` starts the database container and runs the API on `http://localhost:3001`.

## Scripts

| Script         | What it does                                                                                                   |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`     | Starts the database, then the web app and the API together                                                     |
| `pnpm dev:api` | Starts only the API, in watch mode                                                                             |
| `pnpm build`   | Builds every app                                                                                               |
| `pnpm check`   | Runs everything that must pass before a change is done: format, lint, typecheck, tests and the dead-code check |
| `pnpm format`  | Formats every file with Prettier                                                                               |

## API environment

Set in `apps/api/.env`. The API checks them at startup and refuses to start with a list of anything missing or invalid.

| Variable       | Required | Description                                            |
| -------------- | -------- | ------------------------------------------------------ |
| `DATABASE_URL` | Yes      | PostgreSQL connection URL, including the database name |
| `PORT`         | No       | Port the API listens on; defaults to `3001`            |
