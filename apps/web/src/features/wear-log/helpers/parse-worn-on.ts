import type { Wear } from "@scend/contracts";

export function parseWornOn(wornOn: Wear["wornOn"]) {
  const [year = 0, month = 1, day = 1] = wornOn.split("-").map(Number);

  return new Date(year, month - 1, day);
}
