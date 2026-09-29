const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

export function getInitials(name: string) {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(LETTER_OR_DIGIT)?.[0])
    .filter((letter) => letter !== undefined);

  if (letters.length === 0) {
    return "";
  }

  if (letters.length === 1) {
    return letters[0].toLocaleUpperCase();
  }

  return (letters[0] + letters[letters.length - 1]).toLocaleUpperCase();
}
