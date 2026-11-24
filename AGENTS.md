# Scend working agreement

Scend's own rules. The user's shared standards in `~/personal/taya-dev-standards` load in every project and apply here too; where they conflict, these win. Rules for one part of the app are in `.claude/rules/` and load when you work on its files. `ARCHITECTURE.md` describes how the apps fit together. `DECISIONS.md` holds the non-obvious decisions behind specific files, since the code has no comments: read the entries for the files you change.

## Code

- ESLint and Prettier enforce formatting, braces, ternaries, file names, import boundaries and cycles, declaration order and element ids, so those rules aren't repeated here.
- In the web app, feature code lives in its feature folder and is used from outside only through the folder's `index.ts`, plus a `server.ts` for server-only code (data fetchers, server components), so client code can import `index.ts` without pulling in server modules. Export only what is used outside the folder.
- Code with a shared responsibility moves to a shared folder instead of being reached across features.
- Shapes that cross the API boundary are Zod schemas in `@scend/contracts`, defined once when the feature is built and imported by both apps. UI-only and server-only types stay with their owners. Shared types never replace runtime validation at the API.

## Environment

- Next's docs for the installed version are bundled in `apps/web/node_modules/next/dist/docs/`.

## Prototype

- `prototype/` is a sandbox for trying ideas: Scend's code and styling rules, tests and lint rules don't apply there. Move an idea into `apps/web` only when the user asks. How it works is in `prototype/README.md`.
