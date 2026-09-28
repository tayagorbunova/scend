import type { Stamp } from "@scend/contracts";

export type TiltDirection = "left" | "right";

export function getTiltDirection(stampId: Stamp["id"]): TiltDirection {
  let characterCodeSum = 0;

  for (const character of stampId) {
    characterCodeSum += character.charCodeAt(0);
  }

  if (characterCodeSum % 2 === 0) {
    return "right";
  }

  return "left";
}
