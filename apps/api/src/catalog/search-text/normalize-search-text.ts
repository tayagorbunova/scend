import { straightenApostrophes } from "./straighten-apostrophes.ts";

const COMBINING_MARKS = /\p{M}/gu;
const WORD_SEPARATORS = /[^\p{L}\p{N}]+/gu;

export function normalizeSearchText(text: string) {
  return straightenApostrophes(text)
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(WORD_SEPARATORS, " ")
    .trim();
}
