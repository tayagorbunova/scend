import { MOCK_WEARS } from "@/features/wear-log/mock-wears";
import { readDatabase } from "./database";

const PAGE_SIZE = 30;

// Deleting a stamp removes it from its wears and drops wears left with none, as the real API does.
export async function listWears(cursor: string | null) {
  const database = await readDatabase();
  const savedIds = new Set(database.stamps.filter((stamp) => stamp.status === "saved").map((stamp) => stamp.id));
  const wears = MOCK_WEARS.map((wear) => ({ ...wear, stampIds: wear.stampIds.filter((id) => savedIds.has(id)) }))
    .filter((wear) => wear.stampIds.length > 0)
    .sort((a, b) => (a.date === b.date ? b.addedAt - a.addedAt : a.date < b.date ? 1 : -1));
  const start = cursor === null ? 0 : Number(cursor);
  const end = start + PAGE_SIZE;

  return { items: wears.slice(start, end), nextCursor: end < wears.length ? String(end) : null };
}
