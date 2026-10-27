"use client";

import type { Fragrance } from "@scend/contracts";
import { useState } from "react";
import { usePhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { StartScreen } from "../../../start-screen/components/start-screen/start-screen";
import { StartingStampEditor } from "../starting-stamp-editor/starting-stamp-editor";

export function NewStamp() {
  const upload = usePhotoUpload();
  const [fragrance, setFragrance] = useState<Fragrance | null>(null);

  if (fragrance && upload.isSuccess) {
    return <StartingStampEditor fragrance={fragrance} cutout={upload.data} />;
  }

  if (fragrance && upload.isIdle) {
    return <StartingStampEditor fragrance={fragrance} cutout={null} />;
  }

  return (
    <StartScreen
      upload={upload}
      isWaitingForCutout={fragrance !== null}
      onContinue={setFragrance}
      onCancelWaiting={() => setFragrance(null)}
    />
  );
}
