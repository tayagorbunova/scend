import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { StampStatus } from "@scend/contracts";
import { uploadStampPicture } from "@/lib/images-api";
import { ApiError } from "@/lib/send-api-request";
import { createStamp, updateStamp } from "@/lib/stamps-api";
import { PictureExportError } from "../../stamp-editor/export-stamp-picture";
import type { StampEditorHandle } from "../../stamp-editor/stamp-editor";
import { useStampEditorStore } from "../../stamp-editor/store";
import type { EditedStamp } from "../../types";

export type SaveState =
  { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

function getSaveErrorMessage(error: unknown) {
  if (error instanceof PictureExportError) {
    return error.message;
  }

  if (error instanceof ApiError && error.status === 404) {
    return "This stamp no longer exists. It may have been deleted in another tab.";
  }

  if (error instanceof ApiError && error.status === 409) {
    return "Your photo is no longer available. It may have been removed in another tab. Remove the photo or add it again, then save.";
  }

  if (error instanceof ApiError && error.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  return "Could not save your stamp. Please try again.";
}

export function useSaveStamp(
  editedStamp: EditedStamp,
  exportPicture: StampEditorHandle["exportPicture"],
) {
  const design = useStampEditorStore((state) => state.stamp);
  const router = useRouter();

  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });

  const isSavingRef = useRef(false);

  async function saveStamp(status: StampStatus, destination = "/collection") {
    if (isSavingRef.current) {
      return;
    }

    isSavingRef.current = true;
    setSaveState({ status: "saving" });

    try {
      const picture = await exportPicture();
      const { id: pictureImageId } = await uploadStampPicture(picture);

      if (editedStamp.kind === "new") {
        await createStamp({
          status,
          design,
          pictureImageId,
          fragranceId: editedStamp.fragranceId,
        });
      } else {
        await updateStamp(editedStamp.id, { status, design, pictureImageId });
      }
    } catch (error) {
      isSavingRef.current = false;
      setSaveState({ status: "error", message: getSaveErrorMessage(error) });
      return;
    }

    router.push(destination);
    router.refresh();
  }

  return { saveState, saveStamp };
}
