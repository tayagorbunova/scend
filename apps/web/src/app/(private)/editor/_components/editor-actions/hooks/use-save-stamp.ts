import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { StampStatus } from "@scend/contracts";
import { createStamp, updateStamp } from "@/lib/stamps-api";
import { useStampEditorStore } from "../../stamp-editor/store";
import type { EditedStamp } from "../../types";

export type SaveState =
  { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

export function useSaveStamp(editedStamp: EditedStamp) {
  const design = useStampEditorStore((state) => state.stamp);
  const router = useRouter();

  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });

  // State updates reach the next render, not a second click in the same moment.
  const isSavingRef = useRef(false);

  async function saveStamp(status: StampStatus) {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setSaveState({ status: "saving" });

    try {
      if (editedStamp.kind === "new") {
        await createStamp({ status, design });
      } else {
        await updateStamp(editedStamp.id, { status, design });
      }
    } catch {
      isSavingRef.current = false;
      setSaveState({ status: "error", message: "Could not save your stamp. Please try again." });
      return;
    }

    router.push("/collection");
  }

  return { saveState, saveStamp };
}
