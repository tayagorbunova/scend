---
paths:
  - "apps/web/**/*.css"
  - "apps/web/**/*.tsx"
---

# Web styling

Scend's styling rules, on top of the shared `styling` skill. Stylelint enforces the mechanical rules (allowed units per property, token-only values in component CSS, banned values such as `vh`, `transition: all` and `outline: none`), so they aren't repeated here.

## Tokens and CSS

- The global stylesheet with the tokens is imported by both the root layout and Storybook's preview.
- Style with CSS Modules and custom properties. Adding a styling framework needs an explicit decision.
- View transition rules (`::view-transition-*`) go in a plain stylesheet next to the feature, imported by its layout, because the pseudo-elements belong to the document and CSS Modules rename classes inside them ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/::view-transition)). Prefix transition names and classes with the feature (`collection-stamp`). Rules for every transition, such as turning them off for reduced motion, go in the global stylesheet.
- Style React Aria components through their state data attributes (`[data-hovered]`, `[data-pressed]`, `[data-focus-visible]`, `[data-disabled]`), not pseudo-classes: React Aria ignores emulated hover on touch screens, while `:hover` sticks after a tap ([React Aria](https://react-aria.adobe.com/useHover)).
- Next.js orders CSS by import order, and development can order it differently from production. Check order-dependent styles in a production build.

## ui components

- Follow React Aria's prop names wherever they exist: `isDisabled`, `isPending`, `isOpen`, `onPress`, `onChange(value)`, `onOpenChange(isOpen)`. Picking from a list is `onSelect(id)`, with one shared `Option` type (`{ id, label }`). A prop does one thing; a feature is never switched on by another prop's presence.
- Internal parts such as the accent ring stay private to `src/ui`.
- Overlays share one surface style and one offset constant.
- Every state is covered by a Storybook story. The sidebar shows at most a `Playground` with controls and a `States` grid of everything props can set; states that need a play function, such as hover, pressed and focus-visible, are stories tagged `!dev`, hidden from the sidebar. Stories run as tests through Vitest, and the accessibility addon checks each one.

## Layout and accessibility

- Breakpoints: `40rem`, `75rem` and `88rem`, written as literals in media queries (custom properties can't be used there).
- Focus exceptions: focus thickens an underlined text field's underline and colours its label, draws a thicker accent ring around primary and secondary buttons, and thickens the perforated accent outline of the "Create a Scend" stamp, and redraws a wear ticket's outline in the focus colour so the ring follows its notches. All four keep a transparent outline. The stamp's inline text editor draws a thin dashed outline in the text's own colour, so the edit box matches the text it edits.

## Fonts and browsers

- Load fonts through `next/font`: variable fonts, only the subsets and weights in use, each exposed through the `variable` option so font tokens can reference it.
- Support the Next.js defaults: Chrome, Edge and Firefox 111 or newer, Safari 16.4 or newer. Lightning CSS rewrites newer syntax for these browsers (nesting, `oklch()`, `light-dark()`, range media queries, logical properties) but can't add missing features ([Lightning CSS](https://lightningcss.dev/transpilation.html)); `:has()`, for example, needs Firefox 121.

## Checking UI changes

- Run the UI checks from the shared `styling` skill in the running app, or in Storybook for ui components.
