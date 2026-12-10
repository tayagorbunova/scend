# Scend prototype

A sandbox copy of the Scend web app for trying design and feature ideas. It looks and behaves like `apps/web`, but everything under the screens is fake: there's no API, database, background removal or real sign-in. Ideas that work here get built properly in `apps/web`.

## Running it

    pnpm dev:prototype

Then open http://localhost:3100. Any email and password sign you in.

Type-check with `pnpm --dir prototype exec tsc -p tsconfig.json`.

## What's fake

- Data and images live in this browser's IndexedDB. Every account in the browser sees the same collection.
- Photos are used as they are; backgrounds aren't removed. Drawn sample bottles are in `sample-photos/` to drag into the editor. `pnpm --dir prototype sample-photos` re-renders them from `sample-photos/source/`.
- Writes take about 400 ms, photo uploads about 900 ms and fragrance searches about 120 ms, so pending states still show. Stamp reads are instant.
- The fragrance catalog is a copy of `apps/api/src/catalog/seed/fragrances.json`.

## The Proto panel

The **Proto** button in the bottom-left corner opens a panel with:

- **Open the lab**, the list of current explorations at `/lab`.
- **Reset demo data**, which brings back the starting collection.
- **Save as starting collection** (dev only), which makes the current stamps the starting collection by writing them to `src/fake-api/seed/`. Commit that folder to keep it.

## The lab

Explorations show versions of a piece one at a time, switched with the flip bar at the bottom of the page: ← and → or 1–9 switch, R replays, H hides. **Controls** tweaks the current version live, and **Copy** copies its values to paste into chat. `pnpm --dir prototype check <id>` screenshots and scans a finished piece's states. The shared prototyping skill describes the workflow; this is where its versions go.

### Adding an exploration

- Something the app already has: explore it on its real replica screen. The screen calls `useExploration("<id>")` and renders the current version.
- Something new, or a pure effect: give it a lab page at `/lab/<id>` with realistic surroundings.
- An exploration is a folder in `src/lab/`: `definition.ts` (data) and, for lab pages, `page.tsx`. Add the definition to `src/lab/registry.ts`. Render the current version with `key={key}` from `useExploration`, so Replay works.
- A replica exploration's definition uses `place: { kind: "replica", path: "<a real route>" }`; for a dynamic route use an id that exists in the seed data. The version components live in `src/lab/<id>/`, and the screen imports them and calls `useExploration("<id>")`.
- A lab page's folder name must equal the exploration id, and `page.tsx` default-exports the page.
- `definition.ts` and `registry.ts` are read by Node in the check script: only `import type`, explicit `.ts` paths, no `@/` aliases, no components or `.tsx` imports.
- Each exploration gets its own `prototype/<id>` branch.
- Colour controls stay in hex, because `<input type="color">` only takes hex, and so do stamp design colours, which the contract stores as hex.

### Finishing an exploration

- Switch the definition's stage to `states`: `stage: { kind: "states", controls: <the winner's controls, with the user's values as defaults>, states: [{ id: "default", name: "Default" }, …, { id: "stress", name: "Stress" }] }`. Tweaks don't carry over, so if the user tweaked the winner, ask for a Copy line before switching. The flip bar then switches states, and `?state=<id>` opens one directly.
- Check with `pnpm --dir prototype check <id>` while the dev server runs, and read `.checks/<id>/report.md`. If Playwright's Chromium is missing, run `pnpm --dir prototype exec playwright install chromium`.
- In `apps/web`, the states become Storybook stories. The finished piece stays in the replica.

## How it's built

`src/` mirrors `apps/web/src`, so copied files keep their imports. Vite aliases `@scend/contracts` to `src/contracts` and `next/link`, `next/navigation` and `next/image` to React Router stand-ins in `src/shims`. `src/lib/api/request-from-browser.ts` sends every request to `src/fake-api` instead of the network. `src/app` holds the route tree.
