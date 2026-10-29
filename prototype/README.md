# Scend prototype

A sandbox copy of the Scend web app for trying design and feature ideas. It looks and behaves like `apps/web`, but everything under the screens is fake: there's no API, database, background removal or real sign-in. Ideas that work here get built properly in `apps/web`.

The code standards, styling standards, tests and lint rules don't apply here.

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

Explorations show versions of a piece one at a time, switched with the flip bar at the bottom of the page: ← and → or 1–9 switch, R replays, H hides. **Controls** tweaks the current version live, and **Copy** copies its values to paste into chat. `pnpm --dir prototype check <id>` screenshots and scans a finished piece's states. How to work with it is in [PROTOTYPING.md](PROTOTYPING.md).

## How it's built

`src/` mirrors `apps/web/src`, so copied files keep their imports. Vite aliases `@scend/contracts` to `src/contracts` and `next/link`, `next/navigation` and `next/image` to React Router stand-ins in `src/shims`. `src/lib/api/request-from-browser.ts` sends every request to `src/fake-api` instead of the network. `src/app` holds the route tree.
