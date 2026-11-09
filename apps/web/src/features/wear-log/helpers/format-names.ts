const NAME_LIST = new Intl.ListFormat("en-GB", { type: "conjunction" });

const MAX_NAMES = 3;

const NAMES_BEFORE_COUNT = 2;

export function listNames(names: string[]) {
  return NAME_LIST.format(names);
}

export function formatNames(names: string[]) {
  if (names.length <= MAX_NAMES) {
    return listNames(names);
  }

  return listNames([
    ...names.slice(0, NAMES_BEFORE_COUNT),
    `${names.length - NAMES_BEFORE_COUNT} more`,
  ]);
}
