import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { StampStatus } from "@scend/contracts";
import { ApiError } from "@/lib/send-api-request";
import { createStamp, updateStamp } from "@/lib/stamps-api";
import { useStampEditorStore } from "../../stamp-editor/store";
import type { EditedStamp } from "../../types";

export type SaveState =
  { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

function getSaveErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 404) {
    return "This stamp no longer exists. It may have been deleted in another tab.";
  }

  if (error instanceof ApiError && error.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  return "Could not save your stamp. Please try again.";
}

export function useSaveStamp(editedStamp: EditedStamp) {
  const design = useStampEditorStore((state) => state.stamp);
  const router = useRouter();

  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });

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
    } catch (error) {
      isSavingRef.current = false;
      setSaveState({ status: "error", message: getSaveErrorMessage(error) });
      return;
    }

    router.push("/collection");
  }

  return { saveState, saveStamp };
}
