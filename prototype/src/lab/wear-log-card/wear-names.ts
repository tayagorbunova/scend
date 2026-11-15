import type { SavedStamp } from "@/features/wear-log/shared";
import type { Wear } from "@/features/wear-log/wear";

const NAME_LIST = new Intl.ListFormat("en-GB", { type: "conjunction" });

const nameOf = (byId: Map<string, SavedStamp>, id: string) => byId.get(id)?.fragrance.name ?? "a deleted stamp";

export function otherNames(wear: Wear, byId: Map<string, SavedStamp>, cardStampId: string) {
  const others = wear.stampIds.filter((id) => id !== cardStampId).map((id) => nameOf(byId, id));

  return others.length > 0 ? NAME_LIST.format(others) : null;
}

export function editLabel(wear: Wear, byId: Map<string, SavedStamp>, day: string) {
  return `Edit wear of ${NAME_LIST.format(wear.stampIds.map((id) => nameOf(byId, id)))}, ${day}`;
}

export type WearListProps = {
  log: { startEditing: (wear: Wear) => void };
  days: { date: string; wears: Wear[] }[];
  byId: Map<string, SavedStamp>;
  cardStampId: string;
};
