"use client";

import { useRef, useState } from "react";
import type { Fragrance } from "@scend/contracts";
import { Button } from "@/ui/button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { FragranceField, PhotoDropZone, PrivateFragranceForm } from "./components";
import type { PhotoState } from "./hooks";
import styles from "./start-screen.module.css";

const CHOOSE_PERFUME_MESSAGE = "Choose a perfume from the list, or add it yourself.";

type StartScreenProps = {
  photoState: PhotoState;
  isWaitingForCutout: boolean;
  onPhotoSelect: (photo: File) => void;
  onContinueWithoutPhoto: () => void;
  onChoose: (fragrance: Fragrance) => void;
};

type FragranceChoice = {
  query: string;
  fragrance: Fragrance | null;
};

function getFragranceText(fragrance: Fragrance) {
  return `${fragrance.brand.name} ${fragrance.name}`;
}

export default function StartScreen({
  photoState,
  isWaitingForCutout,
  onPhotoSelect,
  onContinueWithoutPhoto,
  onChoose,
}: StartScreenProps) {
  const [choice, setChoice] = useState<FragranceChoice>({ query: "", fragrance: null });
  const [isAddingOwn, setIsAddingOwn] = useState(false);
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);

  const fragranceInputRef = useRef<HTMLInputElement>(null);

  let fragranceError: string | undefined;

  if (hasTriedToContinue && !choice.fragrance) {
    fragranceError = CHOOSE_PERFUME_MESSAGE;
  }

  function changeQuery(query: string) {
    setChoice({ query, fragrance: null });
  }

  function chooseFragrance(fragrance: Fragrance) {
    setChoice({ query: getFragranceText(fragrance), fragrance });
    setIsAddingOwn(false);
  }

  function startAddingOwn() {
    setIsAddingOwn(true);
  }

  function handleContinue() {
    if (!choice.fragrance) {
      setHasTriedToContinue(true);
      fragranceInputRef.current?.focus();
      return;
    }

    if (photoState.status === "failed") {
      onContinueWithoutPhoto();
    }

    onChoose(choice.fragrance);
  }

  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>Create a Scend</h1>
      <div className={styles.close}>
        <IconButtonLink href="/collection" label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
      <div className={styles.content}>
        <PhotoDropZone
          photoState={photoState}
          isWaitingForCutout={isWaitingForCutout}
          onPhotoSelect={onPhotoSelect}
        />
        <div className={styles.fields}>
          <FragranceField
            inputRef={fragranceInputRef}
            query={choice.query}
            chosenFragrance={choice.fragrance}
            errorMessage={fragranceError}
            onQueryChange={changeQuery}
            onChoose={chooseFragrance}
            onAddOwn={startAddingOwn}
          />
          {isAddingOwn && (
            <PrivateFragranceForm defaultName={choice.query} onAdd={chooseFragrance} />
          )}
          <div className={styles.continue}>
            <Button
              isPending={isWaitingForCutout && photoState.status === "making"}
              onPress={handleContinue}
            >
              Continue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
