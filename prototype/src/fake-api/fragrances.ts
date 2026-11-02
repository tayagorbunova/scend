import {
  SEARCH_QUERY_LENGTH,
  type AddFragranceRequest,
  type AddFragranceResult,
  type Concentration,
  type Fragrance,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import catalog from "./catalog.json";
import { readDatabase, writeDatabase } from "./database";
import { buildSearchText, normalizeSearchText } from "./search-text";

const MAX_SEARCH_RESULTS = 10;

function toSlug(text: string) {
  return normalizeSearchText(text).replaceAll(" ", "-");
}

const SHARED_FRAGRANCES: Fragrance[] = catalog.map((entry) => ({
  id: `shared-${toSlug(entry.brand)}-${toSlug(entry.name)}-${entry.concentration}`,
  name: entry.name,
  concentration: entry.concentration as Concentration,
  brand: { id: `brand-${toSlug(entry.brand)}`, name: entry.brand },
  isPrivate: false,
}));

async function readAllFragrances() {
  const database = await readDatabase();

  return [...SHARED_FRAGRANCES, ...database.privateFragrances];
}

function getSearchText(fragrance: Fragrance) {
  return buildSearchText(fragrance.brand.name, fragrance.name, fragrance.concentration);
}

export async function findFragrance(id: Fragrance["id"]) {
  return (await readAllFragrances()).find((fragrance) => fragrance.id === id) ?? null;
}

export async function searchFragrances(query: string): Promise<Fragrance[]> {
  const normalizedQuery = normalizeSearchText(query);

  if (query.trim().length < SEARCH_QUERY_LENGTH.min) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  if (normalizedQuery === "") {
    return [];
  }

  const words = normalizedQuery.split(" ");
  return (await readAllFragrances())
    .filter((fragrance) => words.every((word) => getSearchText(fragrance).includes(word)))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, MAX_SEARCH_RESULTS);
}

export async function addFragrance(
  request: AddFragranceRequest,
): Promise<Pick<AddFragranceResult, "outcome" | "fragrance">> {
  const brandName = request.brandName.trim();
  const name = request.name.trim();
  const normalizedBrand = normalizeSearchText(brandName);
  const normalizedName = normalizeSearchText(name);

  if (normalizedBrand === "" || normalizedName === "") {
    throw new ApiError(400, "NEEDS_LETTER_OR_NUMBER");
  }

  const fragrances = await readAllFragrances();
  const identical = fragrances.find(
    (fragrance) =>
      normalizeSearchText(fragrance.brand.name) === normalizedBrand &&
      normalizeSearchText(fragrance.name) === normalizedName &&
      fragrance.concentration === request.concentration,
  );

  if (identical) {
    return { outcome: "existing", fragrance: identical };
  }

  const brand = fragrances.find(
    (fragrance) => normalizeSearchText(fragrance.brand.name) === normalizedBrand,
  )?.brand ?? { id: crypto.randomUUID(), name: brandName };

  const fragrance: Fragrance = {
    id: crypto.randomUUID(),
    name,
    concentration: request.concentration,
    brand,
    isPrivate: true,
  };

  const database = await readDatabase();

  await writeDatabase({
    ...database,
    privateFragrances: [...database.privateFragrances, fragrance],
  });

  return { outcome: "added", fragrance };
}
