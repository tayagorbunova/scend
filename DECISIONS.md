# Decisions

Non-obvious decisions behind the code, moved here from code comments on 21 November 2026. Code has no comments, so a decision the code can't show gets an entry here, under the file it applies to.

## API

### App

- `src/main.ts`, `KEEP_ALIVE_TIMEOUT_MS = 65_000`: Node closes idle connections after 5 s, and a load balancer that keeps them longer (AWS ALB: 60 s) sometimes reuses a closed one and answers 502. `HEADERS_TIMEOUT_MS` must stay above it. Source: [Nest deployment docs](https://docs.nestjs.com/deployment).
- `src/main.ts`, `bufferLogs`: the logger's format comes from the parsed config, which exists only after the app is created, so startup lines are held until the logger is set.
- `drizzle/0000_baseline.sql`: all earlier migrations were squashed into this baseline on 14 December 2026, before any database was hosted. Its first line, the `pg_trgm` extension, is added by hand: drizzle-kit doesn't generate extensions, and the trigram search indexes need it.
- `src/health/health.module.ts`, `GRACEFUL_SHUTDOWN_MS`: after SIGTERM, terminus answers 503 on `/ready` for this long before Nest closes, so the host stops sending traffic first. 2 s is the NestJS skill's checked value, until the host is chosen. Each of those 503s is logged as an error by the global filter.

### Auth

- `src/auth/create-auth.ts`, `disableOriginCheck: false`: Better Auth turns its origin check off when `NODE_ENV` is "test" or `TEST` is set, so it's set explicitly.
- `src/auth/mount-auth.ts`, `rejectUncheckedBody`: Better Auth's node adapter reads request bodies with no size limit, so the size is checked before the request reaches it.
- `src/configure-app.ts`: Better Auth reads the raw request body, so JSON parsing is added after its routes are mounted.
- `test/auth/session.e2e-spec.ts`: Better Auth allows 3 sign-ups per 10 seconds from one IP, and every test request comes from 127.0.0.1.
- `test/auth/rate-limits.e2e-spec.ts`, `SESSION_CHECKS = 150`: more than Better Auth's default limit of 100 requests per 10 seconds for routes without their own rule.

### Catalog

- `seed-catalog.ts`: fragrances removed from the seed are deleted before the rest is written, so a new entry can take a removed entry's name. Removed brands are deleted after it, so a brand whose fragrances moved to another brand can go in the same run.
- `check-seed-brands.ts`: naming problems stop the seed instead of warning, so agents can't leave them for later. The checks match whole normalized phrases and allow a concentration word that keeps two entries apart or makes up the whole name, as the naming rules of the research skill in `scend-catalog` do. There is no allow-list: a real name the check rejects means the naming rule needs changing, not an exception. Checking every brand name inside fragrance names was tried and dropped on 15 December 2026, because most hits were real product names such as "Miss Dior" and "Terre d'Hermès".
- `seed-catalog.ts`, `RESTRICT_VIOLATION`: the catalog's foreign keys are `on delete restrict`, which Postgres reports as 23001, not 23503. Each delete runs in its own savepoint, so a refused one doesn't abort the seed.
- `vitest.config.ts`, the `seed` project runs after the `e2e` project: the seed deletes every shared fragrance it isn't given, so running beside other test files would delete their fixtures.
- `load-seed-brands.ts`: the brand files live in the private repo `tayagorbunova/scend-catalog`, read from `CATALOG_DIR`, so the researched catalog isn't public with the code. The brand files committed here earlier were rewritten out of main's history on 15 December 2026; the pages of PRs #83, #85 and #86 still show them.

### Images

- `MAX_PHOTO_PIXELS` (`photo-processing.ts`) and `MAX_STAMP_PICTURE_PIXELS` (`stamp-picture-processing.ts`) guard against decompression bombs. sharp's own default allows about 268 megapixels.
- `CUTOUT_QUALITY = 80` (`photo-processing.ts`), measured: WebP at 80 is 32–44% smaller for 0.1–0.2 s, while re-encoding Photoroom's PNG costs 0.7–1.4 s more.
- `DIARY_PHOTO_SIDE = 1600` (`photo-processing.ts`): a diary photo can span the 51 rem panel, about 1600 device pixels on a 2× screen.
- `cutout-warning.ts`, measured: real bottles kept 11–43% of the photo and a blank wall 97%, which sets `NEARLY_EMPTY_SHARE` and `BARELY_CHANGED_SHARE`. Good cutouts scored up to 0.5 and failed ones 1.0, which sets `UNCERTAIN_SCORE = 0.7`.
- `cutout-warning.ts`, `countKeptPixels` lets sharp count so the event loop stays free: a JavaScript loop over a 2048 × 2048 alpha channel blocked it for about 28 ms, sharp for about 1.5 ms. sharp's `stats()` reads the input image, not the processed one, so the threshold runs in its own pass first.
- `test/images/photos.e2e-spec.ts`, simultaneous uploads: saving a usage row checks its user row, so locking the user row holds every upload right after its limit check.

### Stamps

- Lock order: a move renumbers all saved stamps under `lockCollectionOrder`. Every transaction that also locks stamp rows takes that lock first, so the two can't deadlock. This applies in `lock-saved-stamps.ts`, in `StampsService.updateStamp`, and in `StampsService.saveChanges` when the status changes.
- `wear-cursor.ts`: `createdAt` travels as Postgres text so its microseconds survive. A JS `Date` would round them away.
- `packages/contracts/src/stamp.ts`, the unique z-index check sits on `stampArtworkSchema`, not on `stampDesignSchema`: `existingStampSchema` picks fields from the design, and Zod 4's [`.pick()`](https://zod.dev/api#pick) throws on an object schema with refinements ("cannot be used on object schemas containing refinements", tried with Zod 4.6.7).

## Web

### Auth

- `features/auth/helpers/server-session.ts`, `disableRefresh=true`: server components can't pass a refreshed session cookie on to the browser, so only the browser refreshes it.

### Data fetching

- `lib/query/get-query-client.ts`: one client per browser tab, in a module variable. A client kept in state would be thrown away if the first render suspends.
- `lib/stamps/stamp-queries.ts`, `EDITED_STAMP_GC_TIME = 1000`: React Query raises `gcTime` to at least 1000 ms for suspending queries (`@tanstack/react-query`, `build/modern/suspense.js`). A shorter time would drop a copy handed over from the server before the editor reads it.
- `dropEditedStampsWhenClosed` sets a key default rather than a query option, because a query handed over from the server takes its key's defaults.
- `STAMP_STALE_TIME` stays well under the two hours stamp picture links are signed for (`SIGNED_URL_LIFETIME_SECONDS` in `apps/api/src/storage/storage.service.ts`).
- `seedStamp` writes the list's copy with `updatedAt: 0`, which marks it stale: the panel shows it at once and refetches behind it.
- `features/wear-log/helpers/wears-query.ts`: one fragrance's wears sit under the `["wears"]` key too, so a write that refreshes every wear refreshes them as well.

### Collection

- `sortable-stamp-grid.tsx`: dnd-kit makes its handle a "button", so the stamp stays a link, and the screen reader instructions describe it.
- `sortable-stamp-grid.tsx`, `useId` for dnd-kit's id: dnd-kit's own ids count up separately on the server and in the browser, so the instructions' id must come from React.
- `sortable-stamp-grid.tsx`, lifted stamp: dnd-kit lands the drop on its first child's box, so the lift's scale goes on the element inside.
- `stamp-thumbnail.tsx`, the `"unknown"` status never hides the picture: before hydration a cached image may already be painted.
- `stamp-thumbnail.module.css`: a failed picture is hidden with opacity, not visibility, so its alt text still names the link.
- `stamp-thumbnail.module.css`, `--loading-pulse-delay: 400ms`: pulsing from the first frame looked like flicker on fast connections.
- `fragrance-card.module.css`, `.header::before`: a float that keeps the text clear of the part of the stamp below the band. Further down, the text runs full width.
- `fragrance-card.module.css`, `.nav` comes after the heading in the DOM, so Tab from the focused heading reaches it first.
- `fragrance-card.tsx`, the card owns its deletion, not the layout: deleting removes the stamp's query while the card is still open, and the layout reads that query with `useSuspenseQuery`. A layout render at that moment would suspend and fetch the deleted stamp again. The card's children come from the layout, so the delete's progress re-renders only the card's own header.
- `is-light-colour.ts`, `LIGHT_FROM = 0.8`: picked by eye in the card-actions prototype. From there the band's tint is too close to the page to show where the band ends, so the card draws its edges.
- `fragrance-card.module.css`, `--fragrance-card-ring`: a pink focus ring is hard to see on a coloured band, so the keys and tabs take the text colour there. Light bands keep pink. The nav holds only the keys, so it sets `--color-focus-ring` itself. The tabs get `--index-tabs-ring` instead, because their panel holds the diary and the log, which keep pink.
- `folder-envelope.module.css`, `filter: opacity(1)`: makes the element a [backdrop root](https://drafts.fxtf.org/filter-effects-2/#BackdropRoot), so the frost blurs the same with or without a view-transition name.

### Editor

- `caption-handle.tsx`, `SELECTION_BLUE`: Konva Transformer's default anchor colour, so the grip matches the selection box.
- `use-images.ts`, `crossOrigin = "anonymous"`: without CORS the canvas becomes tainted and can't be exported. Each address loads once, so adding or removing an image doesn't reload the others. The cleanup forgets every started load, so [Strict Mode's second mount](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development) starts them again.
- `cache-node.ts`: filters only apply to cached nodes, and the cache must stay sharp under the node's own scale and the 2× export. Noise regrains every cached pixel on each slider step, so no node's cache is allowed to outgrow the whole stamp's.
- `canvas-text.tsx`, the box width: each text's box is as wide as its widest line, so the selection frame and the clickable area end where the letters do, and lines still wrap at `TEXT_WRAP_WIDTH`. Konva 10.9 breaks lines greedily ([`Text._setTextData`](https://github.com/konvajs/konva/blob/master/src/shapes/Text.ts)), so any width from the widest line up to the wrap width gives the same lines, and stamps saved before look the same. The width is rounded up so a fraction of a pixel can't wrap the last word again, and it's at least one em so an empty or one-letter text can still be grabbed.
- `use-editor-font.ts`: [canvas text doesn't redraw when a font arrives](https://konvajs.org/docs/sandbox/Custom_Font.html), so the editor waits for the font. Only the first family is loaded, because the family list also names next/font's `local(Arial)` fallback and `load()` rejects if any face fails.
- `add-fragrance-form.tsx`: the success handler is passed to `mutate`, because [a mutate callback doesn't run once the form has closed](https://tanstack.com/query/v5/docs/framework/react/guides/mutations#mutation-side-effects), so a late add can't replace the user's pick.
- `lib/stamp-outline.ts`: the wave's length (34/7 of its depth), its corner (half a wave) and every type's size limits (`EDGE_SIZE_LIMITS` in the contracts) were picked by eye in the stamp-edge prototype. A perforated edge at notch size 10 draws exactly the outline every stamp had before edges existed, so stamps saved before then look the same.
- `failed-stamp-picture.tsx`, `STAMP_TINT_PERCENT = 15`, measured: at 15% the error red keeps 4.5:1 contrast on every stamp colour down to `#2b2b2b`.
- `bottle-bounds.ts`, measured in the editor-grid prototype on 14 December 2026: scanning a copy at most 1024 px on its long side (`MAX_SAMPLE_SIDE`) takes 6–12 ms per photo, or 21–37 ms for the first one after a page load, and finds the bottle's edges within about half a stamp unit. `stamp-canvas.tsx` measures each photo when it loads, so the first drag doesn't wait for it. `MIN_ALPHA = 26`, about 10% opacity, ignores the faint halo that background removal leaves.
- `alignment.ts`, `SNAP_DISTANCE = 4`: counted in screen pixels, so snapping feels the same at every canvas size. Picked in the editor-grid prototype.
- `use-alignment-guide.ts`: hints match within half an arrow step (`MOVE_STEP / 2`), so only the position nearest the line lights up. An arrow move is applied with `flushSync`, because react-konva updates the canvas nodes during React's commit; the moved node can then be measured in the same key press.
- `stamp-grid.tsx`, `CELL = 35`: picked by eye in the editor-grid prototype. Cells count out from the centre, so the centre lines are always grid lines.
- `grid-ink.ts`, `LIGHT_FROM = 150` (brightness out of 255): picked in the editor-grid prototype. It doesn't reuse the collection's `isLightColour`, which marks only very light stamps and would put white lines on mid greys.
- `text-controls.tsx`, `MIN_SIZE = 8` and `MAX_SIZE = 96`: picked in the text-popover prototype, because the editor's full range up to 200 px made small sizes hard to set. The slider stretches to fit a text that's outside it and keeps that range while the text is selected, because React Aria places each drag step against the current range: a range that followed the value would run away from the pointer. The editor's `rows` follow the line count, so it shows every line in every supported browser without `field-sizing`. Removing a row and finishing an edit use `flushSync`, so the row that takes focus exists when `focus()` runs.
- `text-controls.stories.tsx`, the accessibility check skips the "Aa" chips: they show each text in the stamp's own colours, so their contrast is the stamp's. They're hidden from screen readers, and [WCAG's contrast rule](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) exempts pure decoration.
- `editor-store.ts`, history: `MAX_HISTORY_STEPS = 100` and `REPEAT_WINDOW_MS = 800` were picked in the editor-history prototype. Repeats of one change are grouped by time, so arrow nudges, slider drags and typing each make one step without the controls telling the store when a drag ends.
- `use-history-commands.ts`: the shortcuts listen on the editor screen through React, and on `document` only for key presses on `body`. Popovers render in a portal outside the screen's DOM, and React still bubbles their key presses to the screen, while the collection beside the panel stays out. Focus falls to `body` when nothing is focused, for example after clicking empty space or when an undo removes the focused control. Undo and redo run in `flushSync`, so a button that has just turned off can pass focus to the other one before the browser drops it. A no-break space alternates at the end of the announcement, so the same step twice in a row is read again.

### Diary

- `scend-diary.tsx` (`updateThenFocus`) and `use-entry-editing.ts` (before `onClosed`) apply the state change with `flushSync`, then move focus. React Aria only restores focus to a closed popover's trigger when focus has fallen to the page body, so focus moved straight after the change stays where it was put.
- `photo-grid.tsx`, `FLEX_GROW_SCALE = 100`: [flex hands out only part of the free space](https://www.w3.org/TR/css-flexbox-1/#flex-grow-property) when the grow values add up to less than 1.
- `diary-composer.module.css`, `overflow: visible clip` on the composer: the photo button and Post don't fade. They sit still while the focus line slides down over them, so the composer clips its children at the line. `clip` on the y axis spares the composer's own border and shadow, which draw the line, and the x axis stays visible for focus rings.
- `diary-composer.module.css`, `.actions`: the closed toolbar is a `0fr` grid row, which collapses fully only while `.actions`' vertical margins and padding add up to zero or less. The new-entry `::before` spacer adds the open composer's extra room inside that row, so the text field itself never grows.
- `diary-composer.tsx`, the small Add photos button: at the medium size its focus ring would cross the focus line.

### Wear log

- `group-by-period.ts`: calendar periods, because they never overlap, unlike rolling ones such as "Last 30 days". Period keys become view transition names, which can't contain spaces.
- `wear-period-list.tsx`: named transitions are used only on History's own page. Elsewhere they'd animate apart from their panel.
- `fragrance-log.tsx`, saved stamps read with `useQuery`, not `useSuspenseQuery` like the wear panels: a tab switch renders the new tab's view in the same synchronous render as the tab (`useOptimistic` in `fragrance-card-tabs.tsx`), so the view must not suspend. Its loading state shows inside the tab instead. The error view checks `isLoadingError`, because a failed background refresh sets `status: "error"` but keeps the loaded data ([TanStack Query](https://tanstack.com/query/v5/docs/framework/react/reference/useQuery)).
- `fragrance-log-view.stories.tsx` and `wear-history-view.stories.tsx`, `STORY_NOW`: a fixed Thursday, so every kind of period heading shows whatever today's date is.
- `ticket.module.css`: a ticket with a stub on the right, its paper a light blend of white into the page. It has no outline until a parent sets `--ticket-ink` and `--ticket-outline-width`, for example to show focus. A parent can set `--ticket-white` to blend in more white, as the fragrance card's blank ticket does.
- `ticket.module.css`, `.outline`: two layers. `::after` is the paper and `::before` a ring around it. The paper is inset by the ring's width, with half-circle notches that much wider, so the ring follows the notches. The perforation's slits are painted on the paper.
- `ticket.module.css`, forced colours: the paper is painted the page colour, which hides the ticket, so it gets a thin outline.
- `wear-entry.module.css`, `--stamp-pile-size` (6.35 rem narrow, 6.7 rem wide): the approved ticket design had 6 rem stamps with 1 rem and 1.5 rem padding. The ticket now has 0.75 rem and 1 rem padding, and the stamp grows into the height the smaller padding frees, so every ticket keeps the approved height. Stamps are 0.7 as wide as tall.
- `ticket-link.module.css`: focus redraws the ticket's own outline, so the link keeps a transparent outline for forced colours. Firefox before 121 has no `:has()`, so it can't redraw the ticket, and the link draws the ring instead.

### Shared UI and layout

- Panel headings (`fragrance-card`, `editor-screen`, `stamp-not-found`, `start-screen`, `panel-error`): the heading takes focus from code to anchor the panel. It isn't a control, so its focus outline is transparent.
- View transition names and classes set through custom properties (`site-header`, `wear-period-list`, `wear-prompt`): CSS Modules rename identifiers in `view-transition-*` values, but not inside custom properties.
- `site-header-transitions.css`: the header gets no view transition animation, so it stays on screen and animates live while the page under it changes.
- `site-header.module.css`, `.nav` negative margin: the nav's links pad their focus ring, and pulling the nav back lines its dashes up with the logo.
- `site-header.module.css`, `pointer-events`: clicks on the header's empty space reach the page below, so they still close an open panel.
- `login-layout.module.css`, the logo's `.wordmark` and `.stamp` widths stay in px, so large text doesn't push the stamp over the wordmark.
- `button.module.css` and `icon-button.module.css`: a keyboard press keeps `focus-visible`, so only pointer presses sink.
- `index-tabs.module.css`: a parent can lift the tab list out of the flow and stand it on an edge, as the fragrance card does on its band, with `--index-tabs-list-position`, `--index-tabs-edge` (the edge's distance from the top of the positioned ancestor) and `--index-tabs-list-padding`. It can also set what lies behind the tabs (`--index-tabs-backdrop`), outline them (`--index-tabs-outline`) and recolour their focus ring (`--index-tabs-ring`).
- `icon-button.module.css`: a parent can outline the paper looks with `--icon-button-edge`, as the fragrance card does on light stamps and the editor's save row does on its white panel.
- `index-tabs.tsx`, `children` is a function of the tab id: each tab's panel renders that tab's own content, so the content changes in the same render as the selected tab. Shared content moved into the newly selected panel would be rebuilt there, showing the old tab's content for a frame. One shared panel can't follow the selection either: React Aria's `TabPanel` keeps the id it had at mount, so the tabs' `aria-controls` would point at a panel that no longer exists.
- `index-tabs.module.css`, `--index-tabs-paper` mixes in sRGB with `--index-tabs-backdrop`: the paper is solid, so a line under the tab row, like the light fragrance card's band edge, doesn't show through it. Browsers blend translucent colours in sRGB, so the solid paper matches the translucent paper it replaces. Mixing in OKLCH would pull a coloured backdrop toward pink, because white's hue is 0.
- `index-tabs.module.css`, `.list` `clip-path`: an unselected tab drops below the edge its row stands on, and the clip hides that part. The focus ring is drawn on the tab's paper so it follows the rounded corners, and the clip opens it at the edge. The clip leaves room for the ring above and beside the row.
- `icon-button.module.css`, `.key::after`: the 30 px key's hit area grows to the 44 px control height, but only by `--space-1` on each side, so the hit areas of keys spaced `--space-2` apart touch without overlapping.
- `delete-stamp-button.stories.tsx`, the accessibility scan skips `[data-live-announcer]`: React Aria announces a pending button through a live region that names the button by its id for 7 seconds. The Deleting story's announcement outlives that story, and the next story's scan would find it naming a button that's gone.
- `page-nav.module.css`: other pages show a short flat dash. The current page's dash is wider, bent into a wave, and pushes its label right. Arriving, the line widens and pushes the label at once, then bends into a wave. Leaving, the wave flattens first, then the line shrinks back and the label returns.
- `slider.module.css`, `transform-origin: 0 0`: React Aria centres the thumb with an inline `translate(-50%, -50%)`, which runs before the scale.
- `message.module.css`, `.status:empty`: an empty status stays in the page, so text added later is announced, but takes no place in its parent's gap. `display: none` would take it out of the accessibility tree.
- `image-tile.tsx`, `crossOrigin="anonymous"`: the editor canvas loads the same address with CORS. Loading the tile the same way lets both share one cached response, because a cached response to a request without CORS may lack `Access-Control-Allow-Origin` and break the canvas load.
- `list-box.tsx`, `crossOrigin="anonymous"` on a thumbnail: the same reason as `image-tile.tsx`, since the Layers panel shows the canvas's images.
- `text-icon.tsx`: the "Aa" is Google Sans Flex at weight 500, size 17 and letter spacing −0.4 out of 20, traced with potrace from a render at 100 times the size, then centred. Its outline is 0.1 units wider on each side than the letters, because Chrome on macOS draws small text a little heavier than the same shape as a path. At 16 px the two then cover the same amount of ink (measured 0.263 against 0.264).
- `list-box.module.css`, `user-select: none` and `-webkit-touch-callout: none` on rows: a long press on a touch screen starts a drag, so it mustn't select the label or open iOS's menu for the thumbnail image.
- `popover-trigger.tsx`, `isNonModal`: React Aria's non-modal popovers close only when focus moves to another element, never on a press outside them, and they close when the page scrolls ([React Aria](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/overlays/usePopover.ts)). A press on empty space moves no focus, so `PopoverPanel` closes the popover itself on a `pointerdown` outside it. A press on the popover's own trigger doesn't count as outside, for the listener or for React Aria's blur check, so the trigger's press closes the popover instead of closing and reopening it.
- `list-box.stories.tsx`, the Dragging story's scan skips `[data-dragging]`: during a keyboard drag React Aria hides everything except the drop targets from assistive tech, and the dragged row keeps its tab stop, which axe reports as `aria-hidden-focus`. The dimmed row is inactive while it's dragged, and [WCAG exempts inactive components from contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## Tooling

- `apps/api/drizzle.config.ts` reads the database URL through a getter, so the environment is read only when a command needs the database. knip loads the file from the repo root without `DATABASE_URL` to find the schema files, and a plain value would make that load fail.
- `apps/web/vitest.config.ts`: the Storybook project defines `NEXT_PUBLIC_API_URL`. Stories never send requests, but the browser API client checks the address when it loads.
- CI concurrency group: unique per push to main, because GitHub cancels a queued run when a newer one joins its group.
- CI runs `typecheck` before `lint`, because typecheck generates Next's route types that type-aware lint rules read.
- CI doesn't cache Playwright's browsers: [Playwright says](https://playwright.dev/docs/ci) restoring takes about as long as downloading.
- CI runs API and web tests in separate jobs. A private repo's runner has 2 CPUs, so Vitest uses one worker, and both suites on one runner took over 3 minutes instead of about 2. More API workers measured no faster overall, because Checks takes longer, and they pushed the concurrency tests near Vitest's 5-second timeout (PR #59).
- On a pull request, CI skips a test job when nothing changed in its app, `packages/` or the shared root files listed in the Changes job. Pushes to main run every job, to catch anything a skip missed. The root files are listed by hand because pnpm's changed-package filter counts a lockfile change as a change to the root only. The skip is a job `if`, because a workflow's `paths` filter can only skip the whole workflow.
- CI pins third-party actions to a commit, since a tag can be moved: `dorny/paths-filter` is v4.0.3 and `pnpm/action-setup` is v6.1.1.
