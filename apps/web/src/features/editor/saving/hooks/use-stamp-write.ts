import type { Stamp, StampStatus } from "@scend/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { getStampPanel } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { removeStamp } from "@/lib/stamps/remove-stamp";
import { refreshSavedStamps, stampQuery } from "@/lib/stamps/stamp-queries";
import type { StampCanvasHandle } from "../../canvas/components/stamp-canvas/stamp-canvas";
import type { EditedStamp } from "../../types/edited-stamp";
import type { EditorArtwork } from "../../helpers/editor-artwork";
import { assertCanvasMounted } from "../helpers/export-stamp-picture";
import { createStamp, updateStamp, uploadStampPicture } from "../helpers/stamps-api";

export type StampDestination = { kind: "card" } | { kind: "href"; href: string };

export type StampWrite =
  | {
      kind: "save";
      stamp: EditedStamp;
      status: StampStatus;
      artwork: EditorArtwork;
      hasArtworkChanged: boolean;
      destination: StampDestination;
    }
  | { kind: "delete"; id: Stamp["id"] };

type StampSave = Extract<StampWrite, { kind: "save" }>;

export function useStampWrite() {
  const router = useRouter();
  const navigate = useNavigate();
  const panelHref = usePanelHref();
  const queryClient = useQueryClient();
  const canvasRef = useRef<StampCanvasHandle>(null);

  async function addPicture(artwork: EditorArtwork) {
    const picture = await assertCanvasMounted(canvasRef.current).exportPicture();
    const { id: pictureImageId } = await uploadStampPicture(picture);

    return { ...artwork, pictureImageId };
  }

  async function saveStamp(write: StampSave) {
    const { stamp, status } = write;

    if (stamp.kind === "new") {
      const artwork = await addPicture(write.artwork);
      return createStamp({ fragranceId: stamp.fragrance.id, status, artwork });
    }

    if (write.hasArtworkChanged) {
      const artwork = await addPicture(write.artwork);
      return updateStamp(stamp.stamp.id, { status, artwork });
    }

    return updateStamp(stamp.stamp.id, { status });
  }

  async function writeStamp(write: StampWrite): Promise<string> {
    if (write.kind === "delete") {
      await removeStamp(queryClient, write.id);
      return panelHref(null);
    }

    const saved = await saveStamp(write);

    queryClient.setQueryData(stampQuery(saved.id).queryKey, saved);
    await refreshSavedStamps(queryClient);

    if (write.destination.kind === "href") {
      return write.destination.href;
    }

    return panelHref(getStampPanel(saved));
  }

  function handleWritten(destination: string) {
    navigate(destination);
    router.refresh();
  }

  const write = useMutation({ mutationFn: writeStamp, onSuccess: handleWritten });

  return { canvasRef, write };
}

export type StampWriteMutation = ReturnType<typeof useStampWrite>["write"];
