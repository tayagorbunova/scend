import type { Stamp, StampStatus } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ApiError } from "@/lib/api/api-error";
import { COLLECTION_ROUTE } from "@/lib/routes";
import type { StampCanvasHandle } from "../../canvas/components/stamp-canvas/stamp-canvas";
import type { EditedStamp } from "../../types/edited-stamp";
import type { EditorArtwork } from "../../helpers/editor-artwork";
import { assertCanvasMounted } from "../helpers/export-stamp-picture";
import { createStamp, deleteStamp, updateStamp, uploadStampPicture } from "../helpers/stamps-api";

const NOT_FOUND = 404;

export type StampWrite =
  | {
      kind: "save";
      stamp: EditedStamp;
      status: StampStatus;
      artwork: EditorArtwork;
      hasArtworkChanged: boolean;
      destination: string;
    }
  | { kind: "delete"; id: Stamp["id"] };

async function deleteIfPresent(id: Stamp["id"]) {
  try {
    await deleteStamp(id);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === NOT_FOUND)) {
      throw error;
    }
  }
}

export function useStampWrite() {
  const router = useRouter();
  const canvasRef = useRef<StampCanvasHandle>(null);

  async function addPicture(artwork: EditorArtwork) {
    const picture = await assertCanvasMounted(canvasRef.current).exportPicture();
    const { id: pictureImageId } = await uploadStampPicture(picture);

    return { ...artwork, pictureImageId };
  }

  async function writeStamp(write: StampWrite): Promise<string> {
    if (write.kind === "delete") {
      await deleteIfPresent(write.id);
      return COLLECTION_ROUTE;
    }

    const { stamp, status } = write;

    if (stamp.kind === "new") {
      const artwork = await addPicture(write.artwork);
      await createStamp({ fragranceId: stamp.fragrance.id, status, artwork });
    } else if (write.hasArtworkChanged) {
      const artwork = await addPicture(write.artwork);
      await updateStamp(stamp.stamp.id, { status, artwork });
    } else {
      await updateStamp(stamp.stamp.id, { status });
    }

    return write.destination;
  }

  function handleWritten(destination: string) {
    router.push(destination);
    router.refresh();
  }

  const write = useMutation({ mutationFn: writeStamp, onSuccess: handleWritten });

  return { canvasRef, write };
}

export type StampWriteMutation = ReturnType<typeof useStampWrite>["write"];
