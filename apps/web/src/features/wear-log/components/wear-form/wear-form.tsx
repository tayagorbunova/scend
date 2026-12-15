"use client";

import { parseDate, type CalendarDate } from "@internationalized/date";
import type { Stamp, WriteWearRequest } from "@scend/contracts";
import { useId, useRef, useState } from "react";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { useUnsavedChangesWarning } from "@/lib/leave-guard/use-unsaved-changes-warning";
import { Button } from "@/ui/button";
import { CalendarPopover } from "@/ui/calendar-popover";
import { ChoiceGroup } from "@/ui/choice-group";
import { IconButton } from "@/ui/icon-button";
import { BinIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover, type PopoverPlacement } from "@/ui/popover";
import { ANSWER_EMOJI } from "../../constants/answer-emoji";
import { ANSWER_TINTS } from "../../constants/answer-tints";
import { QUESTIONS } from "../../constants/questions";
import { formatAnswer } from "../../helpers/format-answer";
import type { WearFormWrite } from "../../types/wear-form-write";
import { FillableTicket } from "../fillable-ticket/fillable-ticket";
import { FragrancePicker } from "../fragrance-picker/fragrance-picker";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { useWearDraft } from "./use-wear-draft";
import styles from "./wear-form.module.css";

const WIDE_SCREEN_QUERY = "(width >= 40rem)";

type WearFormMode = { kind: "new" } | { kind: "edit"; onDelete: () => void };

type WearFormProps = {
  mode: WearFormMode;
  initialDraft: WriteWearRequest;
  stamps: Stamp[];
  recentStampIds: Stamp["id"][];
  hasHints: boolean;
  write: WearFormWrite;
  returnHref: string;
  onSave: (request: WriteWearRequest) => void;
  onLeave: (href: string) => void;
};

type Opened = "none" | "picker" | "calendar";

const COPY = {
  new: {
    title: "New wear",
    save: "Log wear",
    discardTitle: "Discard this wear?",
    discardText: "You haven't logged it yet.",
  },
  edit: {
    title: "Edit wear",
    save: "Save",
    discardTitle: "Discard your changes?",
    discardText: "Your changes to this wear aren't saved.",
  },
};

export function WearForm({
  mode,
  initialDraft,
  stamps,
  recentStampIds,
  hasHints,
  write,
  returnHref,
  onSave,
  onLeave,
}: WearFormProps) {
  const headingId = useId();
  const { draft, isChanged, setDate, setNote, toggleStamp, toggleAnswer } =
    useWearDraft(initialDraft);
  const [opened, setOpened] = useState<Opened>("none");
  const [calendarPlacement, setCalendarPlacement] = useState<PopoverPlacement>("left top");
  const [pressed, setPressed] = useState({ slot: false, stub: false });
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [hasTriedDelete, setHasTriedDelete] = useState(false);
  const slotRef = useRef<HTMLButtonElement>(null);
  const stubRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const copy = COPY[mode.kind];
  const isPending = write.status === "pending";
  const stampsById = new Map(stamps.map((stamp) => [stamp.id, stamp]));
  const pickedStamps = draft.stampIds.flatMap((id) => stampsById.get(id) ?? []);
  const saveError = write.status === "error" && write.kind === "save" ? write.message : null;
  const deleteError =
    hasTriedDelete && write.status === "error" && write.kind === "delete" ? write.message : null;
  let below;
  let deleteMessage = <p>It goes from Scend of the day. Your stamps stay in the collection.</p>;

  if (deleteError) {
    deleteMessage = <Message kind="alert">{deleteError}</Message>;
  }

  useUnsavedChangesWarning(isChanged);
  useLeaveGuard("panel", (href) => {
    if (!isChanged || isPending) {
      return false;
    }

    setLeaveHref(href);

    return true;
  });

  function toggleOpened(next: Exclude<Opened, "none">) {
    setOpened(opened === next ? "none" : next);
  }

  function pressSlot() {
    setPressed({ ...pressed, slot: true });
    toggleOpened("picker");
  }

  function pressStub() {
    setPressed({ ...pressed, stub: true });
    setCalendarPlacement(matchMedia(WIDE_SCREEN_QUERY).matches ? "left top" : "bottom end");
    toggleOpened("calendar");
  }

  function pickDate(date: CalendarDate) {
    setDate(date.toString());
    setOpened("none");
  }

  function closePicker() {
    setOpened("none");
    slotRef.current?.focus();
  }

  function requestLeave() {
    if (!isChanged) {
      onLeave(returnHref);

      return;
    }

    setLeaveHref(returnHref);
  }

  function discardAndLeave() {
    const href = leaveHref ?? returnHref;

    setLeaveHref(null);
    onLeave(href);
  }

  function openDeleteConfirm() {
    setHasTriedDelete(false);
    setIsConfirmingDelete(true);
  }

  function confirmDelete(onDelete: () => void) {
    setHasTriedDelete(true);
    onDelete();
  }

  function closeDeleteConfirm(isOpen: boolean) {
    if (!isOpen && !isPending) {
      setIsConfirmingDelete(false);
    }
  }

  if (opened === "picker") {
    below = (
      <div key="picker" className={styles.swap} role="group" aria-label="Pick fragrances">
        <FragrancePicker
          stamps={stamps}
          recentStampIds={recentStampIds}
          selectedIds={draft.stampIds}
          autoFocus
          onToggle={toggleStamp}
          onDone={closePicker}
        />
      </div>
    );
  } else {
    below = (
      <div key="questions" className={styles.swap}>
        {QUESTIONS.map((question) => (
          <ChoiceGroup
            key={question.id}
            label={question.label}
            options={question.options.map((answer) => ({
              id: answer,
              label: formatAnswer(answer),
              emoji: ANSWER_EMOJI[answer],
              tint: ANSWER_TINTS[answer],
            }))}
            selectedIds={draft[question.id]}
            onToggle={(answer) => toggleAnswer(question.id, answer)}
          />
        ))}
      </div>
    );
  }

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <WearPanelHeader
        headingId={headingId}
        title={copy.title}
        closeRef={closeRef}
        isCloseDisabled={isPending}
        onClose={requestLeave}
      />
      <div className={styles.body} inert={isPending}>
        <FillableTicket
          slotRef={slotRef}
          stubRef={stubRef}
          draft={draft}
          stamps={pickedStamps}
          isPickerOpen={opened === "picker"}
          isCalendarOpen={opened === "calendar"}
          isStampHintOpen={hasHints && !pressed.slot}
          isDateHintOpen={hasHints && !pressed.stub}
          onSlotPress={pressSlot}
          onStubPress={pressStub}
          onNoteChange={setNote}
        />
        {below}
      </div>
      <div className={styles.footer}>
        {saveError && (
          <div className={styles.error}>
            <Message kind="alert">{saveError}</Message>
          </div>
        )}
        {mode.kind === "edit" && (
          <IconButton
            ref={deleteRef}
            variant="secondary-danger"
            label="Delete wear"
            tooltipPlacement="top"
            isDisabled={isPending}
            onPress={openDeleteConfirm}
          >
            <BinIcon />
          </IconButton>
        )}
        <Button
          isDisabled={draft.stampIds.length === 0 || (isPending && write.kind === "delete")}
          isPending={isPending && write.kind === "save"}
          onPress={() => onSave(draft)}
        >
          {copy.save}
        </Button>
      </div>

      <CalendarPopover
        triggerRef={stubRef}
        isOpen={opened === "calendar"}
        placement={calendarPlacement}
        value={parseDate(draft.wornOn)}
        onChange={pickDate}
        onOpenChange={(isOpen) => setOpened(isOpen ? "calendar" : "none")}
      />

      {mode.kind === "edit" && (
        <ConfirmPopover
          triggerRef={deleteRef}
          isOpen={isConfirmingDelete || (isPending && write.kind === "delete")}
          title="Delete this wear?"
          placement="top start"
          actions={
            <>
              <Button
                variant="secondary"
                isDisabled={isPending}
                onPress={() => setIsConfirmingDelete(false)}
              >
                Cancel
              </Button>
              <Button
                isPending={isPending && write.kind === "delete"}
                onPress={() => confirmDelete(mode.onDelete)}
              >
                Delete
              </Button>
            </>
          }
          onOpenChange={closeDeleteConfirm}
        >
          {deleteMessage}
        </ConfirmPopover>
      )}

      <ConfirmPopover
        triggerRef={closeRef}
        isOpen={leaveHref !== null}
        title={copy.discardTitle}
        placement="bottom end"
        actions={
          <>
            <Button variant="secondary" onPress={() => setLeaveHref(null)}>
              Keep editing
            </Button>
            <Button onPress={discardAndLeave}>Discard</Button>
          </>
        }
        onOpenChange={(isOpen) => !isOpen && setLeaveHref(null)}
      >
        <p>{copy.discardText}</p>
      </ConfirmPopover>
    </section>
  );
}
