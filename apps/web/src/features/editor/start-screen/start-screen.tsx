"use client";

import type { Perfume } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { ConfirmPopover } from "@/ui/popover";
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
  onCancelWaiting: () => void;
};

type PerfumeChoice = {
  query: string;
  perfume: Perfume | null;
};

function getPerfumeText(perfume: Perfume) {
  return `${perfume.brand.name} ${perfume.name}`;
}

export function StartScreen({
  upload,
  isWaitingForCutout,
  onContinue,
  onCancelWaiting,
}: StartScreenProps) {
  const [choice, setChoice] = useState<PerfumeChoice>({ query: "", perfume: null });
  const [isAddingOwn, setIsAddingOwn] = useState(false);
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const perfumeInputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const hasPickedSomething = choice.perfume !== null || !upload.isIdle;
  let perfumeError;

  if (hasTriedToContinue && !choice.perfume) {
    perfumeError = CHOOSE_PERFUME_MESSAGE;
  }

  function requestLeave(href: string) {
    if (!hasPickedSomething) {
      return false;
    }

    setLeaveTarget(href);
    return true;
  }

  useLeaveGuard(requestLeave);

  function keepCreating() {
    setLeaveTarget(null);
  }

  function handleLeaveOpenChange(isOpen: boolean) {
    if (!isOpen) {
      keepCreating();
    }
  }

  function leave() {
    if (leaveTarget) {
      router.push(leaveTarget);
    }
  }

  function changeChoice(nextChoice: PerfumeChoice) {
    setChoice(nextChoice);

    if (isWaitingForCutout) {
      onCancelWaiting();
    }
  }

  function changeQuery(query: string) {
    changeChoice({ query, perfume: null });
  }

  function choosePerfume(perfume: Perfume) {
    changeChoice({ query: getPerfumeText(perfume), perfume });
    setIsAddingOwn(false);
  }

  function chooseAddedPerfume(perfume: Perfume) {
    choosePerfume(perfume);
    perfumeInputRef.current?.focus();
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
      <div ref={closeRef} className={styles.close}>
        <IconButtonLink href={COLLECTION_ROUTE} label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
      <ConfirmPopover
        triggerRef={closeRef}
        isOpen={leaveTarget !== null}
        title="Leave without creating your stamp?"
        placement="bottom end"
        actions={
          <>
            <Button variant="secondary" onPress={keepCreating}>
              Keep creating
            </Button>
            <Button onPress={leave}>Leave</Button>
          </>
        }
        onOpenChange={handleLeaveOpenChange}
      >
        <p>Your photo and perfume choice won&apos;t be kept.</p>
      </ConfirmPopover>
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
          {isAddingOwn && <AddPerfumeForm defaultName={choice.query} onAdd={chooseAddedPerfume} />}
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
