import { useExploration } from "../use-exploration";
import { usePickedColour } from "./picked-colour";
import { themeTokens } from "./theme-tokens";

const DARK_RULES = `
  .wl-pm__date-mark { mix-blend-mode: screen; color: oklch(from var(--wl-pm-ink) 0.8 calc(c * 0.8) h); }
`;

export function ThemeExploration() {
  const { current, values } = useExploration("themes");
  const pickedHex = usePickedColour();
  const scheme = values.scheme === "Dark" ? "dark" : "light";
  const declarations = Object.entries(themeTokens(current, values, pickedHex, scheme))
    .map(([name, value]) => `${name}: ${value};`)
    .join(" ");
  const darkRules = scheme === "dark" ? DARK_RULES : "";

  return <style>{`html:root { color-scheme: ${scheme}; ${declarations} } ${darkRules}`}</style>;
}
