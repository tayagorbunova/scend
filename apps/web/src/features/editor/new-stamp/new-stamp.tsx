"use client";

import type { Perfume } from "@scend/contracts";
import { useState } from "react";
import { usePhotoUpload } from "../photos/use-photo-upload";
import { StartScreen } from "../start-screen/start-screen";
import { StartingStampEditor } from "./starting-stamp-editor";

export function NewStamp() {
  const upload = usePhotoUpload();
  const [perfume, setPerfume] = useState<Perfume | null>(null);

  if (perfume && upload.isSuccess) {
    return <StartingStampEditor perfume={perfume} cutout={upload.data} />;
  }

  if (perfume && upload.isIdle) {
    return <StartingStampEditor perfume={perfume} cutout={null} />;
  }

  return (
    <StartScreen
      upload={upload}
      isWaitingForCutout={perfume !== null}
      onContinue={setPerfume}
      onCancelWaiting={() => setPerfume(null)}
    />
  );
}
