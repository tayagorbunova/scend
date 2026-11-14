import type { Stamp } from "@scend/contracts";

const LOCALE = "en-GB";

function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .toLocaleLowerCase(LOCALE);
}

function byBrandThenName(a: Stamp, b: Stamp) {
  return (
    a.fragrance.brand.name.localeCompare(b.fragrance.brand.name, LOCALE) ||
    a.fragrance.name.localeCompare(b.fragrance.name, LOCALE)
  );
}

export function searchStamps(stamps: Stamp[], query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean);

  return stamps
    .filter((stamp) => {
      const text = fold(`${stamp.fragrance.brand.name} ${stamp.fragrance.name}`);

      return words.every((word) => text.includes(word));
    })
    .sort(byBrandThenName);
}
