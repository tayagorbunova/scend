import globalsCss from "@/styles/globals.css?raw";
import type { Values } from "../types";
import {
  buildDarkPalette,
  buildPalette,
  contrastRatio,
  formatOklch,
  hexToOklch,
  parseOklch,
  type Oklch,
  type PaletteOptions,
} from "./palette";

export type Scheme = "light" | "dark";

export type PickerVersion = "adjusted" | "exact";

type Tokens = Record<string, string>;

const PINK: Oklch = { l: 0.6297, c: 0.1998, h: 356.86 };

export const PINK_HEX = "#e0458b";

const PINK_LOGO = formatOklch(PINK.l, PINK.c, PINK.h);

const MAX_DARKENING = 0.2;

const DARKENING_STEP = 0.005;

const COLOUR_TOKEN = /^--(color|neutral|blush|pink|amber|red|shadow|logo)-/;

const ROOT_TOKENS: Tokens = Object.fromEntries(
  [...(/:root\s*\{([^}]*)\}/.exec(globalsCss)?.[1] ?? "").matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((match) => [
    match[1],
    match[2]!.trim(),
  ]),
);

export const CHECKS = [
  { label: "Button icons", foreground: "--color-text-inverse", background: "--color-action-brand", minimum: 3 },
  { label: "Accent text", foreground: "--color-text-accent", background: "--color-background", minimum: 4.5 },
  { label: "Badges", foreground: "--color-text-accent-strong", background: "--color-surface-accent", minimum: 4.5 },
  { label: "Focus ring", foreground: "--color-focus-ring", background: "--color-background", minimum: 3 },
] as const;

export type CheckResult = (typeof CHECKS)[number] & { ratio: number; passes: boolean };

export function isPickerVersion(version: string): version is PickerVersion {
  return version === "adjusted" || version === "exact";
}

export function resolveTokens(overrides: Tokens): Tokens {
  const all: Tokens = { ...ROOT_TOKENS, ...overrides };

  function resolve(value: string): string {
    return value.replace(/var\((--[\w-]+)\)/g, (match, name: string) =>
      all[name] === undefined ? match : resolve(all[name]),
    );
  }

  return Object.fromEntries(
    Object.entries(all)
      .filter(([name]) => COLOUR_TOKEN.test(name))
      .map(([name, value]) => [name, resolve(value)]),
  );
}

export function runChecks(resolved: Tokens): CheckResult[] {
  return CHECKS.flatMap((check) => {
    const foreground = parseOklch(resolved[check.foreground] ?? "");
    const background = parseOklch(resolved[check.background] ?? "");

    if (!foreground || !background) {
      return [];
    }

    const ratio = contrastRatio(foreground, background);

    return [{ ...check, ratio, passes: ratio >= check.minimum }];
  });
}

function numberValue(value: number | string | undefined, fallback: number) {
  return typeof value === "number" ? value : fallback;
}

function versionOptions(version: string, values: Values, picked: Oklch): PaletteOptions {
  const paperTint = numberValue(values.paperTint, 1);

  if (version === "ink") {
    return {
      hue: 0,
      accentChroma: 0,
      accentLightness: -numberValue(values.accentDepth, 0.38),
      paperTint: 0,
      paperLightness: numberValue(values.paper, 0.02),
    };
  }

  if (isPickerVersion(version)) {
    return {
      hue: picked.h,
      accentChroma: picked.c / PINK.c,
      accentLightness: version === "exact" ? picked.l - PINK.l : 0,
      paperTint,
      paperLightness: 0,
    };
  }

  const [hue = PINK.h, strength = 1] = String(values.colour).split(":").map(Number);

  return { hue, accentChroma: strength, accentLightness: 0, paperTint, paperLightness: 0 };
}

function readableLightPalette(options: PaletteOptions) {
  for (let darkening = 0; darkening <= MAX_DARKENING; darkening += DARKENING_STEP) {
    const tokens = buildPalette({ ...options, accentLightness: -darkening });

    if (runChecks(resolveTokens(tokens)).every((check) => check.passes)) {
      return tokens;
    }
  }

  return buildPalette({ ...options, accentLightness: -MAX_DARKENING });
}

function exactDarkAccent(picked: Oklch): Tokens {
  const exact = formatOklch(picked.l, picked.c, picked.h);

  return {
    "--pink-500": exact,
    "--color-action-brand": exact,
    "--color-action-brand-pressed": formatOklch(picked.l + 0.06, picked.c, picked.h),
    "--color-border-accent": exact,
    "--color-focus-ring": exact,
  };
}

export function themeTokens(version: string, values: Values, pickedHex: string, scheme: Scheme): Tokens {
  const picked = hexToOklch(pickedHex);
  const options = versionOptions(version, values, picked);
  const light = version === "adjusted" ? readableLightPalette(options) : buildPalette(options);
  const tokens: Tokens =
    scheme === "dark"
      ? {
          ...light,
          ...buildDarkPalette(version === "adjusted" ? { ...options, accentLightness: 0 } : options),
          ...(version === "exact" ? exactDarkAccent(picked) : {}),
        }
      : light;

  if (values.logo === "Pink") {
    tokens["--logo-paper"] = PINK_LOGO;
  }

  return tokens;
}
