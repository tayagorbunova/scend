export function getDiaryLossWarning(entryCount: number | null) {
  if (!entryCount) {
    return null;
  }

  return entryCount === 1
    ? "This also deletes its diary entry."
    : `This also deletes its ${entryCount} diary entries.`;
}
