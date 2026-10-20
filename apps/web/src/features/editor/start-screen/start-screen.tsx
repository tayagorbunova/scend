"use client";

import type { Perfume } from "@scend/contracts";
import { useRef, useState } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import type { PhotoUpload } from "../photos/use-photo-upload";
import { AddPerfumeForm } from "./add-perfume-form";
import { PerfumeField } from "./perfume-field";
import { PhotoDropZone } from "./photo-drop-zone";
import styles from "./start-screen.module.css";

const CHOOSE_PERFUME_MESSAGE = "Choose a perfume from the list, or add it yourself.";

type StartScreenProps = {
  upload: PhotoUpload;
  isWaitingForCutout: boolean;
  onContinue: (perfume: Perfume) => void;
};

type PerfumeChoice = {
  query: string;
  perfume: Perfume | null;
};

function getPerfumeText(perfume: Perfume) {
  return `${perfume.brand.name} ${perfume.name}`;
}

export function StartScreen({ upload, isWaitingForCutout, onContinue }: StartScreenProps) {
  const [choice, setChoice] = useState<PerfumeChoice>({ query: "", perfume: null });
  const [isAddingOwn, setIsAddingOwn] = useState(false);
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);
  const perfumeInputRef = useRef<HTMLInputElement>(null);
  let perfumeError;

  if (hasTriedToContinue && !choice.perfume) {
    perfumeError = CHOOSE_PERFUME_MESSAGE;
  }

  function changeQuery(query: string) {
    setChoice({ query, perfume: null });
  }

  function choosePerfume(perfume: Perfume) {
    setChoice({ query: getPerfumeText(perfume), perfume });
    setIsAddingOwn(false);
  }

  function startAddingOwn() {
    setIsAddingOwn(true);
  }

  function handleContinue() {
    if (!choice.perfume) {
      setHasTriedToContinue(true);
      perfumeInputRef.current?.focus();
      return;
    }

    if (upload.isError) {
      upload.reset();
    }

    onContinue(choice.perfume);
  }

  return (
    <div className={styles.screen}>
      <h1 className={styles.title}>Create a Scend</h1>
      <div className={styles.close}>
        <IconButtonLink href={COLLECTION_ROUTE} label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
      <div className={styles.content}>
        <PhotoDropZone upload={upload} />
        <div className={styles.fields}>
          <PerfumeField
            inputRef={perfumeInputRef}
            query={choice.query}
            chosenPerfume={choice.perfume}
            errorMessage={perfumeError}
            onQueryChange={changeQuery}
            onChoose={choosePerfume}
            onAddOwn={startAddingOwn}
          />
          {isAddingOwn && <AddPerfumeForm defaultName={choice.query} onAdd={choosePerfume} />}
          <div className={styles.continue}>
            <Button isPending={isWaitingForCutout && upload.isPending} onPress={handleContinue}>
              Continue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
