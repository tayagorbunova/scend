import { WEARS_PAGE_SIZE, type Stamp, type Wear, type WearPage, type WriteWearRequest } from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { readDatabase, writeDatabase } from "./database";

function compareNewestFirst(a: Wear, b: Wear) {
  if (a.wornOn !== b.wornOn) {
    return a.wornOn < b.wornOn ? 1 : -1;
  }

  return a.createdAt < b.createdAt ? 1 : -1;
}

// A stamp that was deleted or turned into a draft leaves its wears, and wears left with none drop out, as the real API does.
async function readVisibleWears() {
  const database = await readDatabase();
  const savedIds = new Set(database.stamps.filter((stamp) => stamp.status === "saved").map((stamp) => stamp.id));
  const wears = database.wears
    .map((wear) => ({ ...wear, stampIds: wear.stampIds.filter((id) => savedIds.has(id)) }))
    .filter((wear) => wear.stampIds.length > 0);

  return { database, wears };
}

// The cursor is the next page's offset: callers treat it as opaque, as they do the real API's.
export async function listWears(cursor: string | null, stampId: Stamp["id"] | null): Promise<WearPage> {
  const { wears } = await readVisibleWears();
  const sorted = wears
    .filter((wear) => stampId === null || wear.stampIds.includes(stampId))
    .sort(compareNewestFirst);
  const start = cursor === null ? 0 : Number(cursor);

  if (!Number.isInteger(start) || start < 0) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  const end = start + WEARS_PAGE_SIZE;

  return { items: sorted.slice(start, end), nextCursor: end < sorted.length ? String(end) : null };
}

export async function getWear(id: Wear["id"]) {
  const { wears } = await readVisibleWears();
  const wear = wears.find((candidate) => candidate.id === id);

  if (!wear) {
    throw new ApiError(404, "WEAR_NOT_FOUND");
  }

  return wear;
}

export async function createWear(request: WriteWearRequest) {
  const database = await readDatabase();
  const now = new Date().toISOString();
  const wear: Wear = { ...request, id: crypto.randomUUID(), createdAt: now, updatedAt: now };

  await writeDatabase({ ...database, wears: [...database.wears, wear] });

  return wear;
}

export async function updateWear(id: Wear["id"], request: WriteWearRequest) {
  const existing = await getWear(id);
  const database = await readDatabase();
  const updated: Wear = { ...existing, ...request, updatedAt: new Date().toISOString() };

  await writeDatabase({
    ...database,
    wears: database.wears.map((wear) => (wear.id === id ? updated : wear)),
  });

  return updated;
}

export async function deleteWear(id: Wear["id"]) {
  await getWear(id);

  const database = await readDatabase();

  await writeDatabase({ ...database, wears: database.wears.filter((wear) => wear.id !== id) });

  return undefined;
}
