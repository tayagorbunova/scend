# Styling standards

Standards for all styling in `apps/web`: design tokens, `src/ui` components, feature CSS and Storybook. Stylelint enforces the mechanical rules (allowed units per property, token-only values in component CSS, banned values such as `vh`, `transition: all` and `outline: none`), so they aren't repeated here.

## Units

Respect the reader's text size setting. Browser zoom scales every unit, but the browser's default font size setting only changes `rem` and `em`, so `px` font sizes ignore it ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/font-size)). For each value, ask whether it should grow when the reader's text size grows: if yes, use `rem`; if no, use `px` ([Josh Comeau](https://www.joshwcomeau.com/css/surprising-truth-about-pixels-and-accessibility/)).

| Unit                                                                 | Use for                                                                                               |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `rem`                                                                | Font sizes, spacing, control sizes, content widths, breakpoints                                       |
| `em`                                                                 | Values that follow the element's own font size, such as an icon next to its label or `letter-spacing` |
| `px`                                                                 | Borders, outlines, dividers, shadows                                                                  |
| Unitless                                                             | `line-height`                                                                                         |
| `%`, `fr`, `min()`, `max()`, `clamp()`, viewport and container units | Layout proportions                                                                                    |

- In media queries, `rem` and `em` mean the browser's default font size, so a breakpoint moves when a reader enlarges text ([Media Queries 4](https://www.w3.org/TR/mediaqueries-4/#units)).
- Define token values in `rem` (`rem = px / 16`). Component CSS references tokens.

## Design tokens

- Tokens are CSS custom properties on `:root` in the global stylesheet that both the root layout and Storybook's preview import.
- Two layers:
  - **Base tokens** hold raw values: the colour palette and the scales for spacing, type, radius, border widths, shadows, opacity and motion. They're named by their place in a scale.
  - **Semantic tokens** are named by purpose and reference base tokens. Components use semantic tokens for every colour, never base palette tokens.
- Semantic colours are named by role, not by component: `--color-{role}-{variant}-{state}`, with roles `text`, `background`, `surface`, `border`, `action` and `feedback`, and states `hover`, `pressed` and `disabled`. For example `--color-action-primary-hover` or `--color-text-muted`.
- Other shared purposes get semantic tokens too: control and icon sizes, content widths, z-index layers (`--z-popover`, `--z-tooltip`), the focus ring.
- A component that is truly unique, such as the stamp or the logo, keeps its own tokens next to its code, and those may map straight to base palette tokens: a fixed brand colour has no role to name. Global CSS holds no feature tokens.
- Define only tokens that code uses. When no scale step fits, add a step to the scale instead of a one-off value.
- Check the contrast of every semantic colour pair when you define it, including hover, focused and selected states.

## Components and CSS

- Style with CSS Modules and custom properties. Adding a styling framework needs an explicit decision.
- Keep global CSS to the reset, tokens and base element styles. It applies to every route and Next.js doesn't unload it during navigation.
- View transition rules (`::view-transition-*`) go in a plain stylesheet next to the feature, imported by its layout, because the pseudo-elements belong to the document and CSS Modules rename classes inside them ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/::view-transition)). Prefix transition names and classes with the feature (`collection-stamp`). Rules for every transition, such as turning them off for reduced motion, go in the global stylesheet.
- A component never styles or places its parent (no `grid-area` of the parent's grid) and never reaches into another component's elements. The layout owner places its children.
- Don't give components an outer margin; parents space children with `gap`.
- Style React Aria components through their state data attributes (`[data-hovered]`, `[data-pressed]`, `[data-focus-visible]`, `[data-disabled]`), not pseudo-classes: React Aria ignores emulated hover on touch screens, while `:hover` sticks after a tap ([React Aria](https://react-aria.adobe.com/useHover)). For other elements, put `:hover` inside `@media (hover: hover)` and show focus with `:focus-visible`.
- Skip cascade layers (`@layer`) while ui components are closed. Introduce them deliberately if third-party CSS or cross-module overrides appear.
- Next.js orders CSS by import order, and development can order it differently from production. Check order-dependent styles in a production build.

## ui components

- Build a ui component only when a feature needs it.
- Components are closed: they don't accept `className` or `style`, and appearance changes go through props such as `variant` and `size`.
- Follow React Aria's prop names wherever they exist: `isDisabled`, `isPending`, `isOpen`, `onPress`, `onChange(value)`, `onOpenChange(isOpen)`. Picking from a list is `onSelect(id)`, with one shared `Option` type (`{ id, label }`). A prop does one thing; a feature is never switched on by another prop's presence.
- Button and link versions of a control share one source of styles. Internal parts such as the accent ring stay private to `src/ui`.
- Overlays share one surface style and one offset constant.
- Visually hidden text uses one shared primitive.
- Style every state of an interactive component: default, hover, pressed, focus-visible, disabled, and where relevant selected, invalid and pending.
- Every ui component draws its own focus indicator; consumers never add one.
- Every state is covered by a Storybook story. The sidebar shows at most a `Playground` with controls and a `States` grid of everything props can set; states that need a play function, such as hover, pressed and focus-visible, are stories tagged `!dev`, hidden from the sidebar. Stories run as tests through Vitest, and the accessibility addon checks each one.

## Responsive layout

- Work mobile first: base styles describe the narrowest layout, and `min-width` media queries add to it.
- Breakpoints: `40rem`, `75rem` and `88rem`, written as literals in media queries (custom properties can't be used there). Add to this list only when a layout needs a new one.
- Prefer layouts that adapt without breakpoints: `flex-wrap`, `repeat(auto-fill, minmax(...))`, `min()`, `clamp()`. Use container queries when a component's layout depends on its own width; compute their thresholds from the component's tokens.
- Layouts work at 320 CSS px wide without horizontal scrolling ([WCAG 1.4.10](https://www.w3.org/TR/WCAG22/#reflow)). Two-dimensional content such as the stamp canvas is exempt.
- Let long words wrap (`overflow-wrap`) and let flex or grid children that contain text shrink (`min-width: 0`, `minmax(0, 1fr)`).
- For fluid type with `clamp()`, combine `rem` with `vw` and keep the maximum at most 2.5 times the minimum, so text can still reach 200% zoom ([Smashing Magazine](https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/)).
- Reserve space for images and media (`width` and `height`, or `aspect-ratio`) so loading doesn't shift the layout.

## Accessibility

Aim for [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA.

- Text contrast at least 4.5:1, large text (24px, or 18.67px bold) at least 3:1. Field borders, meaningful icons, focus indicators and state indicators at least 3:1 against adjacent colours, or paired with a non-colour cue. Disabled controls are exempt.
- Don't convey information by colour alone ([1.4.1](https://www.w3.org/TR/WCAG22/#use-of-color)).
- Every interactive element shows a visible focus indicator on keyboard focus, built from the focus ring tokens and drawn with `outline`. The only exceptions: focus thickens an underlined text field's underline and colours its label, draws a thicker accent ring around primary and secondary buttons, and thickens the perforated accent outline of the "Create a Scend" stamp. All three keep a transparent outline, which forced colours mode turns into a visible ring. The stamp's inline text editor draws a thin dashed outline in the text's own colour, so the edit box matches the text it edits.
- Forced colours mode replaces author colours and removes `box-shadow` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors)). Show focus, selected and current states with an outline, border, text or icon.
- Keep focused elements from being hidden by sticky content ([2.4.11](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum)); use `scroll-padding` for sticky headers.
- Pointer targets at least 24 by 24 CSS px ([2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)); primary controls around 44 by 44.
- Body text `line-height` at least 1.5. Don't give elements that contain text a fixed height; use `min-height` and padding ([1.4.12](https://www.w3.org/TR/WCAG22/#text-spacing)).
- Form inputs use a font size of at least `1rem`, or iOS Safari zooms in on focus.
- Never restrict zoom in the Next.js `viewport` export.
- Run non-essential animation only inside `@media (prefers-reduced-motion: no-preference)`.

## Performance

- Animate only `transform` and `opacity` ([web.dev](https://web.dev/articles/animations-guide)), and list transitioned properties explicitly. Exception: small SVG line drawings on controls, such as the accent ring, may animate stroke properties; keep them under half a second and off large areas.
- Load fonts through `next/font`: variable fonts, only the subsets and weights in use, each exposed through the `variable` option so font tokens can reference it.
- Use large blurs, `backdrop-filter` and animated shadows sparingly on big or frequently repainted areas, and measure their cost.

## Browser support

- Support the Next.js defaults: Chrome, Edge and Firefox 111 or newer, Safari 16.4 or newer.
- Lightning CSS rewrites newer syntax for these browsers (nesting, `oklch()`, `light-dark()`, range media queries, logical properties) but can't add missing features ([Lightning CSS](https://lightningcss.dev/transpilation.html)). Check support before relying on a feature (`:has()` needs Firefox 121) and use such features as progressive enhancement.

## Checking UI changes

Check every UI change in the running app or Storybook:

1. Widths: 320px, each breakpoint, and a wide desktop window.
2. Text size: Chrome's font size setting on "Very large", and 200% zoom. No clipped or overlapping text, and no horizontal scrolling outside two-dimensional content.
3. Keyboard only: everything is reachable in a logical order, and focus is always visible and never hidden.
4. DevTools → Rendering: emulate `forced-colors: active`, `prefers-reduced-motion: reduce` and vision deficiencies.
5. Contrast of every new colour pair.
6. On a phone: no hover state sticks after a tap, and targets meet the size rule.
