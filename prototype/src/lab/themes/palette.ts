type Step = { lightness: number; chroma: number; hueOffset: number };

const ACCENT_STEPS: Record<string, Step> = {
  "--pink-200": { lightness: 0.868, chroma: 0.0492, hueOffset: -6.76 },
  "--pink-500": { lightness: 0.6297, chroma: 0.1998, hueOffset: 0 },
  "--pink-600": { lightness: 0.5399, chroma: 0.2004, hueOffset: 3.07 },
  "--pink-700": { lightness: 0.4656, chroma: 0.1712, hueOffset: 2.36 },
};

const TINT_STEPS: Record<string, Step> = {
  "--blush-50": { lightness: 0.9768, chroma: 0.005, hueOffset: -11.58 },
  "--blush-75": { lightness: 0.9505, chroma: 0.0101, hueOffset: -11.44 },
  "--blush-100": { lightness: 0.9372, chroma: 0.0127, hueOffset: -11.37 },
  "--blush-300": { lightness: 0.864, chroma: 0.0129, hueOffset: -11.33 },
};

function toLinearSrgb(lightness: number, chroma: number, hue: number) {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export type Oklch = { l: number; c: number; h: number };

function fromSrgbChannel(channel: number) {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function toSrgbChannel(linear: number) {
  return linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
}

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = [1, 3, 5].map((start) => fromSrgbChannel(parseInt(hex.slice(start, start + 2), 16) / 255)) as [
    number,
    number,
    number,
  ];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(bAxis, a) * 180) / Math.PI;

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bAxis),
    h: (hue + 360) % 360,
  };
}

export function oklchToHex(colour: Oklch) {
  return `#${toLinearSrgb(colour.l, colour.c, colour.h)
    .map((linear) => Math.round(Math.min(1, Math.max(0, toSrgbChannel(Math.min(1, Math.max(0, linear))))) * 255))
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

export function parseOklch(value: string): Oklch | null {
  const match = /^oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)$/.exec(value.trim());

  return match ? { l: Number(match[1]) / 100, c: Number(match[2]), h: Number(match[3]) } : null;
}

function relativeLuminance(colour: Oklch) {
  const [r, g, b] = toLinearSrgb(colour.l, colour.c, colour.h).map((channel) => Math.min(1, Math.max(0, channel))) as [
    number,
    number,
    number,
  ];

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(first: Oklch, second: Oklch) {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a) as [
    number,
    number,
  ];

  return (lighter + 0.05) / (darker + 0.05);
}

function isInGamut(lightness: number, chroma: number, hue: number) {
  return toLinearSrgb(lightness, chroma, hue).every((channel) => channel >= -1e-4 && channel <= 1 + 1e-4);
}

function clampChroma(lightness: number, chroma: number, hue: number) {
  if (isInGamut(lightness, chroma, hue)) {
    return chroma;
  }

  let low = 0;
  let high = chroma;

  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;

    if (isInGamut(lightness, middle, hue)) {
      low = middle;
    } else {
      high = middle;
    }
  }

  return low;
}

export function formatOklch(lightness: number, chroma: number, hue: number) {
  const safeLightness = Math.min(1, Math.max(0, lightness));
  const safeHue = ((hue % 360) + 360) % 360;
  const safeChroma = clampChroma(safeLightness, chroma, safeHue);

  return `oklch(${(safeLightness * 100).toFixed(2)}% ${safeChroma.toFixed(4)} ${safeHue.toFixed(2)})`;
}

export type PaletteOptions = {
  hue: number;
  accentChroma: number;
  accentLightness: number;
  paperTint: number;
  paperLightness: number;
};

export function buildPalette(options: PaletteOptions) {
  const tokens: Record<string, string> = {};

  for (const [name, step] of Object.entries(ACCENT_STEPS)) {
    const lightness = step.lightness < 0.8 ? step.lightness + options.accentLightness : step.lightness;

    tokens[name] = formatOklch(lightness, step.chroma * options.accentChroma, options.hue + step.hueOffset);
  }

  for (const [name, step] of Object.entries(TINT_STEPS)) {
    const lightness = Math.min(0.995, step.lightness + options.paperLightness);

    tokens[name] = formatOklch(lightness, step.chroma * options.paperTint, options.hue + step.hueOffset);
  }

  return tokens;
}

export function buildDarkPalette(options: PaletteOptions) {
  const paperChroma = 0.012 * options.paperTint;
  const paperHue = options.hue - 11.4;
  const accentLightness = Math.min(0.95, 0.68 - options.accentLightness * 0.6);
  const accentChroma = 0.17 * options.accentChroma;
  const background = 0.2 - options.paperLightness;

  const paper = (lightness: number) => formatOklch(lightness, paperChroma, paperHue);
  const ink = (lightness: number) => formatOklch(lightness, 0, options.hue);
  const accent = (lightness: number, chroma: number) => formatOklch(lightness, chroma, options.hue);

  return {
    "--color-background": paper(background),
    "--color-surface": paper(background + 0.05),
    "--color-surface-raised": paper(background + 0.09),
    "--color-surface-muted": paper(background + 0.13),
    "--color-surface-inverse": ink(0.92),
    "--color-surface-accent": accent(0.36, 0.3 * accentChroma),
    "--color-surface-warning": formatOklch(0.36, 0.05, 85),
    "--color-text": ink(0.95),
    "--color-text-inverse": ink(0.18),
    "--color-text-label": ink(0.86),
    "--color-text-muted": ink(0.72),
    "--color-text-accent": accent(Math.max(0.76, accentLightness), 0.8 * accentChroma),
    "--color-text-accent-strong": accent(0.88, 0.45 * accentChroma),
    "--color-text-warning": formatOklch(0.86, 0.08, 85),
    "--color-border-field": ink(0.78),
    "--color-border-accent": accent(accentLightness, accentChroma),
    "--color-action-primary": ink(0.9),
    "--color-action-primary-pressed": ink(0.98),
    "--color-action-secondary": paper(background + 0.07),
    "--color-action-secondary-pressed": paper(background + 0.11),
    "--color-action-tertiary": paper(background + 0.1),
    "--color-action-tertiary-pressed": paper(background + 0.14),
    "--color-action-brand": accent(accentLightness, accentChroma),
    "--color-action-brand-pressed": accent(accentLightness + 0.06, accentChroma),
    "--color-action-danger": formatOklch(0.66, 0.17, 28),
    "--color-action-danger-pressed": formatOklch(0.72, 0.15, 28),
    "--color-feedback-error": formatOklch(0.72, 0.15, 28),
    "--color-focus-ring": accent(accentLightness, accentChroma),
    "--blush-50": paper(background + 0.06),
    "--blush-75": paper(background + 0.1),
    "--blush-100": paper(background + 0.12),
    "--blush-300": paper(background + 0.2),
    "--pink-500": accent(accentLightness, accentChroma),
    "--neutral-100": paper(background + 0.07),
    "--neutral-800": ink(0.9),
    "--shadow-sm": "0 1px 2px rgb(0 0 0 / 40%), 0 2px 6px rgb(0 0 0 / 30%)",
    "--shadow-md": "0 2px 4px rgb(0 0 0 / 35%), 0 8px 18px rgb(0 0 0 / 45%)",
  };
}
