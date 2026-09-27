"use client";

import { useState } from "react";
import type { Fragrance } from "@scend/contracts";
import { usePhotoCutout } from "../start-screen/hooks";
import StartScreen from "../start-screen/start-screen";
import StartingStampEditor from "./starting-stamp-editor";

export default function NewStamp() {
  const { photoState, makeCutout, removePhoto } = usePhotoCutout();

  const [chosenFragrance, setChosenFragrance] = useState<Fragrance | null>(null);

  if (chosenFragrance && photoState.status === "ready") {
    return <StartingStampEditor fragrance={chosenFragrance} cutout={photoState.cutout} />;
  }

  if (chosenFragrance && photoState.status === "none") {
    return <StartingStampEditor fragrance={chosenFragrance} cutout={null} />;
  }

  return (
    <StartScreen
      photoState={photoState}
      isWaitingForCutout={chosenFragrance !== null}
      onPhotoSelect={makeCutout}
      onContinueWithoutPhoto={removePhoto}
      onChoose={setChosenFragrance}
    />
  );
}
