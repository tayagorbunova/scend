---
name: catalog-research
description: Rules for researching fragrances for Scend's shared catalog and writing them into the seed's brand files. Use when adding a brand, filling in a brand's fragrances, checking a brand file against its sources, or adding new launches.
---

# Catalog research

Scend's shared catalog is the brand files in the `brands/` folder of the private repo `tayagorbunova/scend-catalog`, checked out at the folder `CATALOG_DIR` names in `apps/api/.env`, relative to `apps/api` (usually `~/personal/scend-catalog`). The catalog stays private: never copy brand files or their entries into this public repo, its PRs or its issues. Each fragrance is only a brand, a name and a concentration. These rules decide what goes in and how it's written.

## Sources

- Start with the brand's own website: its full collection pages, product pages and sitemap.
- Retailers, Wikipedia and the fragrance press confirm entries and add discontinued ones.
- Before writing a brand's file, look in each of these:
  - The brand's sitemap, not only its "view all" page: some fragrances have a product page but no place in the listings.
  - The brand's sites in the US, UK, France, the Gulf, Australia and Japan: some scents are sold in only some countries.
  - The names inside the brand's gift sets: some fragrances are only listed there.
  - Retailers' product feeds for the brand, such as a Shopify store's product list.
  - Wikipedia and the fragrance press, such as Now Smell This, for discontinued fragrances.
  - The brand's old pages on the Wayback Machine (web.archive.org), for discontinued fragrances. Find captures through the archive's calendar and URL lists, prefer archived product pages over listings (listings often saved only their first products), and open at most one archive page every 5 seconds. For big sites such as chanel.com, the archive's URL lists fail: open the calendar of one exact address instead (from the brand's sitemap or a link on an archived page), and follow links from there.
- A fragrance the brand's own site lists, now or in an archived copy, needs no second source. Anything else, including every discontinued fragrance, needs two independent sources.
- A discontinued fragrance whose name two sources confirm, but whose concentration no source states, goes in as `unknown`.
- Never use Fragrantica, Parfumo, or any API or dataset built from them (FragDB, ParfumDB, Fragella and the like). Their terms forbid copying their databases. Don't open their pages even to confirm one entry.
- Only write what a page you opened says. A search result's title or snippet isn't a source. Barcode lookup sites, marketplace resellers and gift shops don't count either. Never add a fragrance from memory, and never guess a concentration.

## What counts

- Perfumes in every concentration, limited editions and discontinued fragrances.
- Body mists from every brand, as `body_mist`.
- Hair mists, as `hair_mist`, including a hair mist of a perfume that's already in the file. A mist sold for both hair and body is a `body_mist`.
- Solid perfumes and perfume balms, as `solid_perfume`, including the solid version of a perfume that's already in the file.
- Not gift sets, minis, travel sizes, refills, body lotions, body oils, shower gels, deodorants or home scents, and not a special bottle or artist edition of a fragrance that's already in the file.

## How to write an entry

- **Brand:** as the brand writes it on its own site: "Yves Saint Laurent", "Maison Francis Kurkdjian", "Jo Malone London".
- **Name:** without the brand and without the concentration: "Sauvage", not "Dior Sauvage Eau de Toilette".
- **Collections:** leave out a collection or line name such as "Le Vestiaire des Parfums", "La Collection Privée" or "Montblanc Collection", the way the brand titles its own product page: "Saharienne", "Gris Dior". Keep it only when two of the brand's fragrances would otherwise have the same name and concentration; then the later one gets its collection name ("Saharienne Le Vestiaire des Parfums"), or its launch year if it has no collection.
- **Flankers** are their own name: "Sauvage Elixir", "Libre Intense", "Good Girl Blush".
- **Each concentration is its own entry:** Sauvage `eau_de_toilette` and Sauvage `eau_de_parfum` are two entries.
- **Concentration words** stay out of the name when they name the entry's own concentration, even when the brand prints them as part of it: "Myrrh & Tonka" `eau_de_cologne`, not "Myrrh & Tonka Cologne Intense"; "Libre" `parfum`, not "Libre Le Parfum". A concentration word that differs from the entry's concentration is part of the name: Byredo's "Sunday Cologne" is an `eau_de_parfum`, so it keeps "Cologne". Keep them also when removing them would make two entries the same, as with "Sauvage Extrait" next to Sauvage `parfum`. Words that aren't concentrations, such as "Elixir", "Intense" or "L'Eau", are part of the name.
- **"Intense" after a concentration**, as in "Eau de Parfum Intense" or "Eau de Toilette Intense", describes the concentration and stays out of the name: "Ultra Male" `eau_de_toilette`, "The One Gold" `eau_de_parfum`. It stays in when the product's own name has it ("For Her Intense", "Scandal Intense"), or when leaving it out would make two entries the same: "L'Interdit Intense" next to "L'Interdit", both `eau_de_parfum`.
- **Concentration** is one of: `parfum` (also extrait, extrait de parfum, pure perfume), `eau_de_parfum`, `eau_de_toilette`, `eau_de_cologne` (also cologne), `eau_fraiche`, `perfume_oil` (also attar, oil), `body_mist` (also body spray, fragrance mist, hair and body mist), `hair_mist`, `solid_perfume` (also solid, perfume balm), `unknown` (only when no source states it). A concentration the list doesn't have, such as "Essence de Parfum" or "Elixir de Parfum", is also written as `unknown`, and the report names it with its entries, so one that keeps coming up can become its own concentration.
- Write names with their real accents and symbols, as the brand does: "Acqua di Giò", "N°5", "J'adore".
- One entry per brand, name and concentration. Ignore bottle sizes and refillable versions.

## Brand files

- One file per brand, named after the brand without accents, in lowercase, with `&` as `and` and every run of other characters as one hyphen: `maison-francis-kurkdjian.json`, `victoria-s-secret.json`, `d-s-and-durga.json`.
- The shape: `{ "id", "name", "fragrances": [{ "id", "name", "concentration" }] }`.
- A new brand or fragrance gets a new UUID from `node -e "console.log(crypto.randomUUID())"`.
- Never change an existing id. To fix a name or concentration, edit the entry in place; to remove a fragrance, delete its entry.
- Keep fragrances in the order the research found them; don't sort the file.

## Checking a brand

A second agent, not the one that researched the brand, checks every entry:

- Open a source page for each entry and confirm the brand, name and concentration.
- Fix what a source contradicts, and remove what no allowed source confirms.
- Report each change with the page it came from.

## Finding what's missing

A third agent, neither the researcher nor the checker, looks for gaps:

- Build its own list of the brand's fragrances from sources the researcher didn't use: retailers' brand pages, the brand's other regional sites and its sitemap, Wikipedia and the press.
- Add what the file lacks, under the same rules, and report each addition with its source and why the research missed it.

## Before a PR

- After every change to a brand file, run `pnpm --dir apps/api seed:check`. It needs no database. It stops on a duplicate, a reused id, a brand in two files, a name that repeats its own concentration, or a gift set, mini, travel size or refill. Fix what it lists before going on.
- Run `pnpm --dir apps/api db:seed` against a local database. It runs the same checks first.
- Run `pnpm exec prettier --config .prettierrc.json --write <catalog checkout>/brands/` from this repo's root.
- The PR goes to `scend-catalog`, not to this repo. Its description lists each brand's sources: the pages that confirmed its entries.
