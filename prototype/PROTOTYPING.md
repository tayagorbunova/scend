# Prototyping

How to explore and finish a piece of Scend in the prototype. Read this whenever the owner asks to prototype, explore or try something.

## Where

- Something the app already has: explore it on its real replica screen. The screen calls `useExploration("<id>")` and renders the current version.
- Something new, or a pure effect: give it a lab page at `/lab/<id>` with realistic surroundings.
- `src/lab/example/` is the template: `definition.ts` (data) and, for lab pages, `page.tsx`. Add the definition to `src/lab/registry.ts`. Render the current version with `key={key}` from `useExploration`, so Replay works.
- A replica exploration's definition uses `place: { kind: "replica", path: "<a real route>" }`; for a dynamic route use an id that exists in the seed data. The version components live in `src/lab/<id>/`, and the screen imports them and calls `useExploration("<id>")`.
- A lab page's folder name must equal the exploration id, and `page.tsx` default-exports the page.
- `definition.ts` and `registry.ts` are read by Node in the check script: only `import type`, explicit `.ts` paths, no `@/` aliases, no components or `.tsx` imports.
- If Playwright's Chromium is missing, run `pnpm --dir prototype exec playwright install chromium`.

## 1. Explore

- Three versions by default, five at most. Each is a clearly different direction, named by its character ("Quiet", "Editorial", "Playful"), never A, B, C.
- Use realistic content in realistic amounts.
- Versions are visuals only: no edge cases, error states, accessibility work, tests or stress tests yet.
- Give every version live controls for its two to five key values. When the owner pastes a Copy line, make those values the version's defaults.
- Write colours in `oklch()`, and prefer the existing tokens. When reusing a hex colour, convert it exactly so it renders the same. Two places stay hex: colour controls, because `<input type="color">` only takes hex, and stamp design colours, which the contract stores as hex.

## 2. Pick

When the owner picks a winner, delete the other versions and ask: "Build the full version now?"

## 3. Full version (only after a yes)

- Switch the definition's stage to `states` and build every state the piece can be in (for example default, hover, pressed, focus, disabled, pending, empty, error, one item, many items, limit reached). Feed each state with mock data. The flip bar now switches states, and `?state=<id>` opens one directly.
- The stage shape is `stage: { kind: "states", controls: <the winner's controls, with the owner's values as defaults>, states: [{ id: "default", name: "Default" }, …, { id: "stress", name: "Stress" }] }`. Tweaks don't carry over, so if the owner tweaked the winner, ask for a Copy line before switching.
- Add a `stress` state: worst cases stacked in one labelled column (very long and very short text, missing data, emoji and other scripts, large numbers, many items, a 320px-wide frame). Fix what visibly breaks.
- Meet the accessibility bar in `STYLING_STANDARDS.md`. Run `pnpm --dir prototype check <id>` with the dev server running, read `.checks/<id>/report.md`, look at the screenshots, fix and re-run until it's clean. axe only catches mechanical problems, so also judge the screenshots and tab order yourself.
- Report a short table of what was checked, what broke and what was fixed, with anything left open. Then ask: "Add it to the real app now?"

## 4. Real app (only after a yes)

Build it in `apps/web` under its standards. The states become Storybook stories; repeat the stress and accessibility checks there. Then remove the exploration from the prototype and keep the finished piece in the replica.

## Always

- Never move to the next stage without the owner's yes.
- Each exploration gets its own `prototype/<id>` branch. Commit only with the owner's OK.
- Verify with `pnpm --dir prototype exec tsc -p tsconfig.json` and a look at every version or state in the browser pane.
