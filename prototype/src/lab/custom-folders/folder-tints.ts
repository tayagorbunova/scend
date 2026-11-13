import type { Folder } from "./mock-folders";

export type TintVersion = "plain" | "pastel" | "stamps" | "deep" | "picked";

// One colour per folder, in shelf order, repeating.
const PASTEL = ["#f2a7bd", "#a9d4b5", "#a9c8ec", "#f4d78a", "#cdb4ec", "#f6bd99"];
const DEEP = ["#c2185b", "#2e7d5b", "#1e5aa8", "#c98a00", "#6a3fa0", "#c4561a"];

export type Pastel = {
  lightness: number;
  chroma: number;
};

function toLinear(channel: number) {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function toHexChannel(linear: number) {
  const value = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;

  return Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0");
}

// Colours in OKLCH (https://bottosson.github.io/posts/oklab/), where equal lightness looks equally light for every hue.
function toOklch(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => toLinear(parseInt(hex.slice(start, start + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r! + 0.5363325363 * g! + 0.0514459929 * b!);
  const m = Math.cbrt(0.2119034982 * r! + 0.6806995451 * g! + 0.1073969566 * b!);
  const s = Math.cbrt(0.0883024619 * r! + 0.2817188376 * g! + 0.6299787005 * b!);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return {
    lightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    chroma: Math.hypot(a, bAxis),
    hue: ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360,
  };
}

function toLinearRgb(lightness: number, chroma: number, hue: number) {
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

// Back to an sRGB hex, clamped to range: a colour outside sRGB makes Chrome's backdrop blur leave complementary-coloured
// fringes on the frosted paper.
function oklchToHex(lightness: number, chroma: number, hue: number) {
  return `#${toLinearRgb(lightness, chroma, hue).map(toHexChannel).join("")}`;
}

// Any picked colour as a pastel of the same hue: lifted to at least the pastel lightness and held to its strength.
// At 0.84 lightness every hue fits in sRGB up to about 0.078 strength; more than that gets clipped and looks like a
// faded rainbow instead of a pastel.
export function toPastel(hex: string, pastel: Pastel) {
  const colour = toOklch(hex);

  return oklchToHex(Math.max(colour.lightness, pastel.lightness), Math.min(colour.chroma, pastel.chroma), colour.hue);
}

export function getFolderTint(version: TintVersion, folder: Folder, index: number, pastel: Pastel) {
  if (version === "pastel") {
    return PASTEL[index % PASTEL.length];
  }

  if (version === "deep") {
    return DEEP[index % DEEP.length];
  }

  if (version === "picked") {
    return toPastel(folder.colour, pastel);
  }

  // The first stamp's background colour; an empty folder stays white.
  if (version === "stamps") {
    return folder.stamps[0]?.design.backgroundColor;
  }

  return undefined;
}
