import type { EditorArtwork } from "../../helpers/editor-artwork";

function isDeepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) {
    return true;
  }

  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
    return false;
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
      return false;
    }

    return a.every((item, index) => isDeepEqual(item, b[index]));
  }

  const aRecord = a as Record<string, unknown>;
  const bRecord = b as Record<string, unknown>;
  const aKeys = Object.keys(aRecord);

  if (aKeys.length !== Object.keys(bRecord).length) {
    return false;
  }

  return aKeys.every(
    (key) => Object.hasOwn(bRecord, key) && isDeepEqual(aRecord[key], bRecord[key]),
  );
}

export function isSameArtwork(a: EditorArtwork, b: EditorArtwork) {
  return isDeepEqual(a, b);
}
