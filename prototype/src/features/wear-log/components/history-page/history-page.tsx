import { getSavedStamps } from "@/features/collection/server";
import { useServerData } from "@/fake-server/use-server-data";
import { WearHistory } from "../wear-history/wear-history";
import { WearPrompt } from "../wear-prompt/wear-prompt";

export function HistoryPage() {
  const stamps = useServerData(["saved-stamps"], getSavedStamps);

  return (
    <>
      <WearPrompt />
      <WearHistory stamps={stamps} />
    </>
  );
}
