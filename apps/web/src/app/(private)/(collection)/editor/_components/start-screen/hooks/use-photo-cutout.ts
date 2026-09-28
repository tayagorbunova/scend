import { useEffect, useRef, useState } from "react";
import type { UploadedPhoto } from "@scend/contracts";
import { uploadPickedPhoto } from "../../stamp-editor/upload-picked-photo";

export type PhotoState =
  | { status: "none" }
  | { status: "making"; previewUrl: string }
  | { status: "ready"; cutout: UploadedPhoto }
  | { status: "failed"; message: string };

type CutoutRequest = {
  previewUrl: string;
};

function releasePreview(request: CutoutRequest | null) {
  if (request) {
    URL.revokeObjectURL(request.previewUrl);
  }
}

export function usePhotoCutout() {
  const [photoState, setPhotoState] = useState<PhotoState>({ status: "none" });

  const requestRef = useRef<CutoutRequest | null>(null);

  useEffect(() => {
    return () => {
      releasePreview(requestRef.current);
      requestRef.current = null;
    };
  }, []);

  async function makeCutout(photo: File) {
    releasePreview(requestRef.current);

    const request: CutoutRequest = { previewUrl: URL.createObjectURL(photo) };

    requestRef.current = request;
    setPhotoState({ status: "making", previewUrl: request.previewUrl });

    const result = await uploadPickedPhoto(photo);

    if (requestRef.current !== request) {
      return;
    }

    releasePreview(request);
    requestRef.current = null;

    if (result.status === "failed") {
      setPhotoState({ status: "failed", message: result.message });
      return;
    }

    setPhotoState({ status: "ready", cutout: result.photo });
  }

  function removePhoto() {
    releasePreview(requestRef.current);
    requestRef.current = null;
    setPhotoState({ status: "none" });
  }

  return { photoState, makeCutout, removePhoto };
}
