import { toOklch } from "./to-oklch";

const LIGHT_FROM = 0.8;

export function isLightColour(hex: string) {
  return toOklch(hex).lightness >= LIGHT_FROM;
}
