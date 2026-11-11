import type { Wear } from "@scend/contracts";
import { parseWornOn } from "./parse-worn-on";

export function isUpcoming(wornOn: Wear["wornOn"], now: Date) {
  return parseWornOn(wornOn) > now;
}
