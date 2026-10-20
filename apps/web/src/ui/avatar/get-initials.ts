const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

export function getInitials(name: string) {
  const letters = name
    .split(/\s+/)
    .map((word) => LETTER_OR_DIGIT.exec(word)?.[0])
    .filter((letter) => letter !== undefined);

  const first = letters.at(0);
  const last = letters.at(-1);

  if (first === undefined || last === undefined) {
    return "";
  }

  if (letters.length === 1) {
    return first.toLocaleUpperCase();
  }

  return (first + last).toLocaleUpperCase();
}
