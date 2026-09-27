# Scend API

NestJS API for Scend. It handles authentication with Better Auth and stores data in PostgreSQL through Drizzle ORM.

## Requirements

- Node.js 24
- pnpm 12
- Docker, for the local PostgreSQL database

## Setup

Run these commands from the repository root.

1. Install dependencies and start PostgreSQL:

   ```bash
   pnpm install
   docker compose up -d db
   ```

2. Create the environment file:

   ```bash
   cp apps/api/.env.example apps/api/.env
   ```

3. Generate a secret and paste it into `BETTER_AUTH_SECRET` in `apps/api/.env`:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
   ```

4. Apply the database migrations:

   ```bash
   pnpm --filter @scend/api db:migrate
   ```

5. Start the API in watch mode at `http://localhost:3001`:

   ```bash
   pnpm dev:api
   ```

## Environment variables

| Variable             | Description                                                                   |
| -------------------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`       | PostgreSQL connection URL. The example value matches `compose.yaml`.          |
| `BETTER_AUTH_URL`    | Public origin of this API, without a path.                                    |
| `WEB_ORIGIN`         | Origin of the web app. It is the only origin allowed by CORS and Better Auth. |
| `BETTER_AUTH_SECRET` | Secret for signing auth cookies and tokens. At least 32 characters.           |
| `PORT`               | Optional. Defaults to `3001`. Keep it consistent with `BETTER_AUTH_URL`.      |

`.env` is loaded from the directory the command runs in; the pnpm scripts run in `apps/api`. Variables already set in the environment take precedence over `.env`. In production, `BETTER_AUTH_URL` and `WEB_ORIGIN` must use HTTPS.

## Scripts

Run in `apps/api`, or from the root with `pnpm --filter @scend/api <script>`.

| Script        | Description                                                                   |
| ------------- | ----------------------------------------------------------------------------- |
| `start:dev`   | Start in watch mode.                                                          |
| `build`       | Compile to `dist/`.                                                           |
| `start:prod`  | Run the compiled build.                                                       |
| `typecheck`   | Type-check without emitting files.                                            |
| `lint`        | Lint `src/`.                                                                  |
| `test:run`    | Run unit tests (`*.spec.ts`).                                                 |
| `test:e2e`    | Run end-to-end tests (`*.e2e-spec.ts`).                                       |
| `db:generate` | Generate a migration from schema changes.                                     |
| `db:migrate`  | Apply pending migrations.                                                     |
| `db:check`    | Check migration files for consistency.                                        |
| `db:seed`     | Add and update the shared perfume catalog from `src/db/seed/fragrances.json`. |

## Changing the database schema

1. Edit the table files in `src/db/schema/`. For a new table, add a file named after the table and export it from `src/db/schema/index.ts`. Both the app and drizzle-kit read the schema from that file.
2. Run `db:generate` to create a migration in `drizzle/`.
3. Review the generated SQL.
4. Run `db:migrate` to apply it.

## Routes

- `/api/auth/*`: Better Auth endpoints, such as sign-up, sign-in, sign-out and session.
- `GET /users/me`: the current user.

Every NestJS route requires a signed-in session unless it is marked with `@Public()`.
