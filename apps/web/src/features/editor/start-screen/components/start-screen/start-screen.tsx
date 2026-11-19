import type { AddFragranceResult, Fragrance, FragranceSearchResult } from "@scend/contracts";
import { useEffect, useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { getStampPanel } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { Button } from "@/ui/button";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { AddFragranceForm } from "../add-fragrance-form/add-fragrance-form";
import {
  EXISTING_STAMP_HEADINGS,
  ExistingStampNotice,
} from "../existing-stamp-notice/existing-stamp-notice";
import { ExistingStampPicture } from "../existing-stamp-picture/existing-stamp-picture";
import { FragranceField } from "../fragrance-field/fragrance-field";
import { PhotoDropZone } from "../photo-drop-zone/photo-drop-zone";
import { describeExistingMatch } from "./describe-existing-match";
import styles from "./start-screen.module.css";

const CHOOSE_FRAGRANCE_MESSAGE = "Choose a fragrance from the list, or add it yourself.";

type StartScreenProps = {
  upload: PhotoUpload;
  isWaitingForPhoto: boolean;
  onContinue: (fragrance: Fragrance) => void;
  onCancelWaiting: () => void;
};

type FragranceChoice = {
  query: string;
  chosen: FragranceSearchResult | null;
  addOutcome: AddFragranceResult["outcome"] | null;
};

function getFragranceText(fragrance: Fragrance) {
  return `${fragrance.brand.name} ${fragrance.name}`;
}

export function StartScreen({
  upload,
  isWaitingForPhoto,
  onContinue,
  onCancelWaiting,
}: StartScreenProps) {
  const [choice, setChoice] = useState<FragranceChoice>({
    query: "",
    chosen: null,
    addOutcome: null,
  });
  const [isAddingOwn, setIsAddingOwn] = useState(false);
  const [hasTriedToContinue, setHasTriedToContinue] = useState(false);
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const fragranceInputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const panelHref = usePanelHref();
  const hasPickedSomething = choice.chosen !== null || !upload.isIdle;
  const existingStamp = choice.chosen?.stamp ?? null;
  let fragranceError;
  let existingMatchMessage = null;
  let announcement = null;

  if (hasTriedToContinue && !choice.chosen) {
    fragranceError = CHOOSE_FRAGRANCE_MESSAGE;
  }

  if (choice.chosen && choice.addOutcome === "existing") {
    existingMatchMessage = describeExistingMatch(choice.chosen);
    announcement = existingMatchMessage;
  } else if (existingStamp) {
    announcement = EXISTING_STAMP_HEADINGS[existingStamp.status];
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    const screen = screenRef.current;

    if (!isAddingOwn || !screen) {
      return;
    }

    let frame = 0;

    const keepEndInView = () => {
      screen.scrollIntoView({ block: "end" });

      const isSettling = screen
        .getAnimations({ subtree: true })
        .some((animation) => animation.effect?.getTiming().iterations !== Infinity);

      if (isSettling) {
        frame = requestAnimationFrame(keepEndInView);
      }
    };

    frame = requestAnimationFrame(keepEndInView);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isAddingOwn]);

  function requestLeave(href: string) {
    if (!hasPickedSomething) {
      return false;
    }

    setLeaveTarget(href);
    return true;
  }

  useLeaveGuard("panel", requestLeave);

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
      navigate(leaveTarget);
    }
  }

  function changeChoice(nextChoice: FragranceChoice) {
    setChoice(nextChoice);

    if (isWaitingForPhoto) {
      onCancelWaiting();
    }
  }

  function changeQuery(query: string) {
    changeChoice({ query, chosen: null, addOutcome: null });
  }

  function chooseFragrance(
    chosen: FragranceSearchResult,
    addOutcome: FragranceChoice["addOutcome"] = null,
  ) {
    changeChoice({ query: getFragranceText(chosen.fragrance), chosen, addOutcome });
    setIsAddingOwn(false);
  }

  function chooseAddedFragrance({ outcome, ...chosen }: AddFragranceResult) {
    chooseFragrance(chosen, outcome);
    fragranceInputRef.current?.focus();
  }

  function startAddingOwn() {
    setIsAddingOwn(true);
  }

  function openExistingStamp() {
    if (existingStamp) {
      navigate(panelHref(getStampPanel(existingStamp)));
    }
  }

  function searchAgain() {
    changeQuery("");
    fragranceInputRef.current?.focus();
  }

  function handleContinue() {
    if (!choice.chosen) {
      setHasTriedToContinue(true);
      fragranceInputRef.current?.focus();
      return;
    }

    if (upload.isError) {
      upload.reset();
    }

    onContinue(choice.chosen.fragrance);
  }

  let photoSpot = <PhotoDropZone upload={upload} />;
  let nextStep = (
    <div className={styles.continue}>
      <Button isPending={isWaitingForPhoto && upload.isPending} onPress={handleContinue}>
        Continue
      </Button>
    </div>
  );

  if (choice.chosen && existingStamp) {
    photoSpot = (
      <div className={styles.existingStamp}>
        <ExistingStampPicture key={existingStamp.id} stamp={existingStamp} />
      </div>
    );
    nextStep = (
      <ExistingStampNotice
        fragranceName={choice.chosen.fragrance.name}
        status={existingStamp.status}
        onOpen={openExistingStamp}
        onSearchAgain={searchAgain}
      />
    );
  }

  return (
    <div ref={screenRef} className={styles.screen}>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        Create a Scend
      </h1>
      <div ref={closeRef} className={styles.close}>
        <IconButtonLink href={panelHref(null)} label="Close">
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
        {photoSpot}
        <div className={styles.fields}>
          <FragranceField
            inputRef={fragranceInputRef}
            query={choice.query}
            chosenFragrance={choice.chosen?.fragrance ?? null}
            errorMessage={fragranceError}
            onQueryChange={changeQuery}
            onChoose={chooseFragrance}
            onAddOwn={startAddingOwn}
          />
          {existingMatchMessage && <Message kind="note">{existingMatchMessage}</Message>}
          {isAddingOwn && (
            <AddFragranceForm defaultName={choice.query} onAdd={chooseAddedFragrance} />
          )}
          <VisuallyHidden role="status">{announcement}</VisuallyHidden>
          {nextStep}
        </div>
      </div>
    </div>
  );
}
