import { getSavedStamps } from "@/features/collection/server";
import { WearHistory } from "../wear-history/wear-history";
import { WearPrompt } from "../wear-prompt/wear-prompt";

export async function HistoryPage() {
  const stamps = await getSavedStamps();

  return (
    <>
      <WearPrompt />
      <WearHistory stamps={stamps} />
    </>
  );
}
