"use client";

import type { Fragrance } from "@scend/contracts";
import { useState } from "react";
import { DocumentTitle } from "@/components/document-title/document-title";
import { usePhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { StartScreen } from "../../../start-screen/components/start-screen/start-screen";
import { StartingStampEditor } from "../starting-stamp-editor/starting-stamp-editor";

export function NewStamp() {
  const upload = usePhotoUpload({ defaultRemoveBackground: true });
  const [fragrance, setFragrance] = useState<Fragrance | null>(null);
  let screen = (
    <StartScreen
      upload={upload}
      isWaitingForPhoto={fragrance !== null}
      onContinue={setFragrance}
      onCancelWaiting={() => setFragrance(null)}
    />
  );

  if (fragrance && upload.isSuccess) {
    screen = <StartingStampEditor fragrance={fragrance} photo={upload.data} />;
  } else if (fragrance && upload.isIdle) {
    screen = <StartingStampEditor fragrance={fragrance} photo={null} />;
  }

  return (
    <>
      <DocumentTitle>Create a Scend</DocumentTitle>
      {screen}
    </>
  );
}
