# Code standards

Scend's rules for TypeScript and React, on top of the shared code rules. ESLint and Prettier enforce formatting, braces, ternaries, file names, import boundaries and cycles, declaration order and element ids, so those rules aren't repeated here. Styling rules are in `STYLING_STANDARDS.md`; architecture is in `ARCHITECTURE.md`.

## Naming and components

- Props types are named `<ComponentName>Props`.
- Routes are named constants in `src/lib/routes.ts`, because features link to each other's pages.
- Keep main components focused on composition and coordination. Extract cohesive responsibilities into components or hooks, and tolerate small repetition when an abstraction would add awkward parameters or indirection.

## Organization

- Feature code lives in its feature folder and is used from outside only through the folder's `index.ts`. Export only what is used outside the folder.
- In the web app, files inside a feature are grouped by kind: `components/`, `hooks/`, `helpers/`, `types/`, `constants/`, `styles/` and `state/`, each created only when needed. Every component has its own folder in `components/`, named after it, with its `.tsx`, its CSS module, and any hook or helper only it uses. The kind folders hold what several components share. Tests sit next to what they test, and component folders have no `index.ts`.
- Feature-wide constants are grouped by purpose in the feature's `constants/`.
- `state/` holds only the store or reducer, its provider and its selectors. Types that several files share go in `types/`; a type that belongs to one function or store stays in its file.
- A large feature is split into areas (`editor/canvas/`), each laid out the same way. Code used by one area lives in that area, so the feature's root holds only what several areas share.
- In the API, each Nest module has its own folder. Its Nest files (`*.module`, `*.controller`, `*.service`, `*.schema`, `*.guard`, `*.decorator`, `*.filter`) stay at the module's root, where the suffix names their kind; plain functions go in `helpers/`, with their specs next to them.
- Code with a shared responsibility moves to a shared folder instead of being reached across features. A component that several features use and that works with app data, such as a stamp, goes in `src/components/`, laid out like a feature's `components/`; generic design-system pieces go in `src/ui/`, and non-visual helpers in `src/lib/`.
- Shapes that cross the API boundary are Zod schemas in `@scend/contracts`, defined once when the feature is built and imported by both apps. UI-only and server-only types stay with their owners. Shared types never replace runtime validation at the API.

## React and state

- Follow React's [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure): group values that change together, prevent contradictory states, derive values instead of storing them, avoid duplicates, and keep state flat. Each piece of state has one owner; everything else is derived from it.
- Keep shared feature state in a store or reducer, and DOM or canvas nodes and input drafts in their owning components or hooks. Props remain right for explicit dependencies and non-null data. If a store library is used, subscribe with focused selectors.
- Use effects only to synchronize with something outside React. Use `useCallback` only when a stable identity has a concrete purpose, and refs for mutable bookkeeping that doesn't drive rendering.
- Reset state that belongs to a prop value with `key={value}`, not with an effect.
- Never read DOM or canvas nodes during render. Compute geometry with pure functions over data.
- A context's default value is `null`, and its hook throws when used outside the provider.
- Client requests go through TanStack Query, and its status is the flow's one status union. A query passes TanStack's `AbortSignal` to its request, so a replaced or unmounted read is aborted and its stale result ignored. A mutation isn't aborted, because aborting doesn't undo a write on the server; a second trigger is ignored while it's pending.
- A resource has one mutation state for all its writes (for example saving and deleting a stamp), and editing is locked while a write is pending.
- Every status the code exposes has a UI branch, or an entry in `docs/todo.md`.
- When refactoring, preserve cleanup, focus restoration, keyboard defaults and IME behaviour.

## Tests

- API: every endpoint has tests. The session guard and the CSRF check are covered once for all endpoints in one table-driven test. Endpoint tests cover their own rules, status and error codes, and parse each response with its contract schema. Pure logic with real edge cases gets unit tests.
- Web: ui components are tested through their Storybook stories, which cover every state (see `STYLING_STANDARDS.md`), run by Vitest and checked by the accessibility addon. Don't repeat in other tests what a story already covers. Other web tests are unit tests of pure logic where a bug means lost data, a wrong picture or a wrong accessible name, each justified when it's added. No routine hook or component tests, and no browser end-to-end tests yet.
