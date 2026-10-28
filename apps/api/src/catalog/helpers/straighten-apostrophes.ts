const TYPOGRAPHIC_APOSTROPHES = /[‘’ʼ]/g;

export function straightenApostrophes(text: string) {
  return text.replace(TYPOGRAPHIC_APOSTROPHES, "'");
}
