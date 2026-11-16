import { useEffect } from "react";
import type { Control, Controls, Values } from "./types";

type CssVar = [name: string, value: string];

function toCssValue(value: Values[string] | undefined, control: Control) {
  if (control.kind !== "range") {
    return String(value);
  }

  return control.unit === "%" ? String(Number(value) / 100) : `${value}${control.unit}`;
}

export function controlVars(prefix: string, controls: Controls, values: Values): CssVar[] {
  return Object.entries(controls).map(([name, control]) => [`--${prefix}-${name}`, toCssValue(values[name], control)]);
}

export function controlDefaults(controls: Controls): Values {
  return Object.fromEntries(Object.entries(controls).map(([name, control]) => [name, control.default]));
}

// Popovers and tooltips render outside the page, so lab values go on the root element while the page is open.
export function useRootCssVars(cssVars: CssVar[]) {
  const cssVarsKey = JSON.stringify(cssVars);

  useEffect(() => {
    const root = document.documentElement;
    const entries: CssVar[] = JSON.parse(cssVarsKey);

    entries.forEach(([name, value]) => root.style.setProperty(name, value));

    return () => entries.forEach(([name]) => root.style.removeProperty(name));
  }, [cssVarsKey]);
}
