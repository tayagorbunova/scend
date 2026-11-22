---
paths:
  - "apps/api/**"
---

# API

## Organization

- Each Nest module has its own folder. Its Nest files (`*.module`, `*.controller`, `*.service`, `*.schema`, `*.guard`, `*.decorator`, `*.filter`) stay at the module's root, where the suffix names their kind; plain functions go in `helpers/`, with their specs next to them.
- Code outside a module's folder imports it through its `index.ts`. Scripts that Node runs without a build, such as the seed and `drizzle.config.ts`, import a `standalone.ts` instead: it exports only code without decorators, because Node's type stripping can't run them.

## Tests

- Every endpoint has tests. The session guard and the CSRF check are covered once for all endpoints in one table-driven test. Endpoint tests cover their own rules, status and error codes, and parse each response with its contract schema.
- Pure logic with real edge cases gets unit tests.
