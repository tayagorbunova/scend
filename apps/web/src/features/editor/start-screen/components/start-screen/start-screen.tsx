import type { Fragrance } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { ConfirmPopover } from "@/ui/popover";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { AddFragranceForm } from "../add-fragrance-form/add-fragrance-form";
import { FragranceField } from "../fragrance-field/fragrance-field";
import { PhotoDropZone } from "../photo-drop-zone/photo-drop-zone";
import styles from "./start-screen.module.css";

const CHOOSE_FRAGRANCE_MESSAGE = "Choose a fragrance from the list, or add it yourself.";

type StartScreenProps = {
  upload: PhotoUpload;
  isWaitingForCutout: boolean;
  onContinue: (fragrance: Fragrance) => void;
  onCancelWaiting: () => void;
};

type FragranceChoice = {
  query: string;
  fragrance: Fragrance | null;
};

function getFragranceText(fragrance: Fragrance) {
  return `${fragrance.brand.name} ${fragrance.name}`;
}

export function StartScreen({
  upload,
  isWaitingForCutout,
  onContinue,
  onCancelWaiting,
}: StartScreenProps) {
  const [choice, setChoice] = useState<FragranceChoice>({ query: "", fragrance: null });
  const [isAddingOwn, setIsAddingOwn] = useState(false);
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const fragranceInputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const router = useRouter();
  const hasPickedSomething = choice.fragrance !== null || !upload.isIdle;
  let fragranceError;

  if (hasTriedToContinue && !choice.fragrance) {
    fragranceError = CHOOSE_FRAGRANCE_MESSAGE;
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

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

  function changeChoice(nextChoice: FragranceChoice) {
    setChoice(nextChoice);

    if (isWaitingForCutout) {
      onCancelWaiting();
    }
  }

  function changeQuery(query: string) {
    changeChoice({ query, fragrance: null });
  }

  function chooseFragrance(fragrance: Fragrance) {
    changeChoice({ query: getFragranceText(fragrance), fragrance });
    setIsAddingOwn(false);
  }

  function chooseAddedFragrance(fragrance: Fragrance) {
    chooseFragrance(fragrance);
    fragranceInputRef.current?.focus();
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

    if (upload.isError) {
      upload.reset();
    }

    onContinue(choice.fragrance);
  }

  return (
    <div className={styles.screen}>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        Create a Scend
      </h1>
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
        <p>Your photo and fragrance choice won&apos;t be kept.</p>
      </ConfirmPopover>
      <div className={styles.content}>
        <PhotoDropZone upload={upload} />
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
            <AddFragranceForm defaultName={choice.query} onAdd={chooseAddedFragrance} />
          )}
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
