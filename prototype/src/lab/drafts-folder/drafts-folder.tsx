import type { StampList } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { flushSync } from "react-dom";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { useExploration } from "../use-exploration";
import type { VersionProps } from "./parts";
import { getScenario } from "./scenarios";
import { StressColumn } from "./stress";
import { Sealed } from "./versions";
import "./drafts-folder.css";

const FOLDER_TRANSITION = "folder";

function useDrafts() {
  const { data } = useSuspenseQuery({
    queryKey: ["stamps"],
    queryFn: ({ signal }) => requestFromBrowser<StampList>("/stamps", { signal }),
    staleTime: Infinity,
  });

  return data.items
    .filter((stamp) => stamp.status === "draft")
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function DraftsFolder({ savedGrid }: Pick<VersionProps, "savedGrid">) {
  const { current, values, key } = useExploration("drafts-folder");
  const drafts = useDrafts();
  // The state decides where the envelope starts; a click flips it from there.
  const [flippedKey, setFlippedKey] = useState<string | null>(null);

  if (current === "stress") {
    return <StressColumn drafts={drafts} values={values} />;
  }

  const scenario = getScenario(current, drafts);

  function toggle() {
    const update = () => flushSync(() => setFlippedKey((flipped) => (flipped === key ? null : key)));

    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }

    document.startViewTransition({ update, types: [FOLDER_TRANSITION] });
  }

  return (
    <Sealed
      key={key}
      drafts={scenario.drafts}
      savedGrid={savedGrid}
      values={values}
      isOpen={scenario.isOpen !== (flippedKey === key)}
      preview={scenario.preview}
      onToggle={toggle}
    />
  );
}
