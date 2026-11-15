import type { Wear } from "@scend/contracts";

export function isWornOn(wears: readonly Wear[], date: Wear["wornOn"]) {
  return wears.some((wear) => wear.wornOn === date);
}
