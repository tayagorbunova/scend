"use client";

import { useRef, useState } from "react";
import type { Fragrance } from "@scend/contracts";
import { fraunces } from "@/styles/fonts";
import { FragranceSearch, PhotoPreview, StartChoices } from "./components";
import type { PhotoState } from "./hooks";
import styles from "./start-screen.module.css";

type StartScreenProps = {
  photoState: PhotoState;
  isWaitingForCutout: boolean;
  onPhotoSelect: (photo: File) => void;
  onContinueWithoutPhoto: () => void;
  onChoose: (fragrance: Fragrance) => void;
};

type StartStep = "choosing" | "searching";

export default function StartScreen({
  photoState,
  isWaitingForCutout,
  onPhotoSelect,
  onContinueWithoutPhoto,
  onChoose,
}: StartScreenProps) {
  const [step, setStep] = useState<StartStep>("choosing");

  const searchFormRef = useRef<HTMLFormElement>(null);

  function focusSearchField() {
    const field = searchFormRef.current?.elements.namedItem("query");

    if (field instanceof HTMLInputElement) {
      field.focus();
    }
  }

  function handlePhotoSelect(photo: File) {
    setStep("searching");
    onPhotoSelect(photo);
    focusSearchField();
  }

  function handleContinueWithoutPhoto() {
    onContinueWithoutPhoto();
    focusSearchField();
  }

  function showSearch() {
    setStep("searching");
  }

  return (
    <main className={styles.page}>
      <h1 className={fraunces.className}>Create a stamp</h1>
      {step === "choosing" && (
        <StartChoices onPhotoSelect={handlePhotoSelect} onSearchByName={showSearch} />
      )}
      <PhotoPreview
        photoState={photoState}
        isWaitingForCutout={isWaitingForCutout}
        onPhotoSelect={handlePhotoSelect}
        onContinueWithoutPhoto={handleContinueWithoutPhoto}
      />
      {step === "searching" && <FragranceSearch ref={searchFormRef} onChoose={onChoose} />}
    </main>
  );
}
