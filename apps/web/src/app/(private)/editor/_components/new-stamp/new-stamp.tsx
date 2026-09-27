"use client";

import { useState } from "react";
import type { Fragrance, StampDesign } from "@scend/contracts";
import StampEditorScreen from "../stamp-editor-screen/stamp-editor-screen";
import StartScreen from "../start-screen/start-screen";
import { buildStartingStamp } from "./build-starting-stamp";

type NewStampStep =
  | { step: "choosing" }
  | { step: "editing"; fragranceId: Fragrance["id"]; initialDesign: StampDesign };

export default function NewStamp() {
  const [currentStep, setCurrentStep] = useState<NewStampStep>({ step: "choosing" });

  async function handleChoose(fragrance: Fragrance) {
    const initialDesign = await buildStartingStamp(fragrance, new Date());

    setCurrentStep({ step: "editing", fragranceId: fragrance.id, initialDesign });
  }

  if (currentStep.step === "choosing") {
    return <StartScreen onChoose={handleChoose} />;
  }

  return (
    <StampEditorScreen
      editedStamp={{ kind: "new", fragranceId: currentStep.fragranceId }}
      initialDesign={currentStep.initialDesign}
      focusHeadingOnMount
    />
  );
}
