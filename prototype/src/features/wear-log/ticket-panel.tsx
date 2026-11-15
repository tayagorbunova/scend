import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Dialog, Popover } from "react-aria-components";
import type { Stamp } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { CloseIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { OVERLAY_OFFSET } from "@/ui/popover/overlay-offset";
import surfaceStyles from "@/ui/popover/overlay-surface.module.css";
import { Calendar } from "./date-field";
import { QUESTIONS, useDraft, type Draft } from "./draft";
import { TicketHints } from "./hints";
import { FragrancePicker } from "./picker";
import { EMOJI, capitalise } from "./options";
import { QuestionGroup } from "./questions";
import { parseDate } from "./shared";

const NAME_LIST = new Intl.ListFormat("en-GB", { type: "conjunction" });
const PILE_SPREAD = 0.18;
const PILE_VISIBLE = 4;
const MAX_NAMES = 3;
const NAMES_BEFORE_MORE = 2;

// Like History's tickets: up to three names, otherwise two and a count. The slot's label still lists every name.
function shortNames(names: string[]) {
  if (names.length <= MAX_NAMES) {
    return NAME_LIST.format(names);
  }

  return NAME_LIST.format([...names.slice(0, NAMES_BEFORE_MORE), `${names.length - NAMES_BEFORE_MORE} more`]);
}

// Ticket won with these values.
const TICKET = { stampWidth: 5, tilt: 3 };

// The date stub's Roll hover: how faint yesterday and tomorrow are, and how far the day turns.
const ROLL = { peek: 0.3, shift: 0.2 };

// Settled in earlier rounds: space under each question's label, chip height and the pop when picked.
const CHIPS = { labelGap: 0.5, chipHeight: 2.125, pop: 1.2 };

// The picker's fade and rise as it takes the answers' place.
const PICKER = { duration: 300, rise: 12 };

function shiftDay(date: Date, days: number) {
  const shifted = new Date(date);

  shifted.setDate(shifted.getDate() + days);

  return shifted.getDate();
}

type Open = "none" | "picker" | "date";

type SaveStatus = "idle" | "pending" | "error";

type DeleteStatus = "idle" | "confirming" | "pending" | "error";

type HintPhase = "shown" | "leaving" | "gone";

// A hint's row shrinks away so the ticket and what's below glide into its place; with reduced motion there's nothing to wait for.
function useHint(isShownAtStart: boolean) {
  const [phase, setPhase] = useState<HintPhase>(isShownAtStart ? "shown" : "gone");

  function leave() {
    if (phase !== "shown") {
      return;
    }

    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setPhase(isReduced ? "gone" : "leaving");
  }

  return { phase, leave, onLeft: () => setPhase("gone") };
}

type PanelHeaderProps = {
  title: string;
  closeRef?: RefObject<HTMLSpanElement | null>;
  isCloseDisabled?: boolean;
  onClose: () => void;
};

// The panel's title takes focus when it opens, so screen readers start at the top of the form.
export function PanelHeader({ title, closeRef, isCloseDisabled = false, onClose }: PanelHeaderProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="wf-panel__top">
      <h2 ref={headingRef} className="wf-panel__title" tabIndex={-1}>
        {title}
      </h2>
      <span ref={closeRef}>
        <IconButton label="Close" isDisabled={isCloseDisabled} onPress={onClose}>
          <CloseIcon />
        </IconButton>
      </span>
    </div>
  );
}

type TicketPanelProps = {
  isEditing: boolean;
  initialDraft: Draft;
  collection: Stamp[];
  byId: Map<string, Stamp>;
  recentIds: string[];
  onSave: (draft: Draft) => Promise<void>;
  onDelete?: () => Promise<void>;
  onLeave: () => void;
};

type LeavePrompt = { from: "close" | "cancel"; href: string | null } | null;

// You fill in the History ticket itself: the stamp slot picks fragrances, the stub picks the day, chips land on the ticket.
export function TicketPanel({ isEditing, initialDraft, collection, byId, recentIds, onSave, onDelete, onLeave }: TicketPanelProps) {
  const router = useRouter();
  const state = useDraft(initialDraft);
  const [open, setOpen] = useState<Open>("none");
  const [save, setSave] = useState<SaveStatus>("idle");
  const [deleting, setDeleting] = useState<DeleteStatus>("idle");
  const [leavePrompt, setLeavePrompt] = useState<LeavePrompt>(null);
  const stubRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLButtonElement>(null);
  // Opening the picker from the slot moves focus to its search; Done brings it back to the slot.
  const [isPickerOpenedHere, setIsPickerOpenedHere] = useState(false);
  const closeRef = useRef<HTMLSpanElement>(null);
  const cancelRef = useRef<HTMLSpanElement>(null);
  const deleteRef = useRef<HTMLSpanElement>(null);
  // Each hint goes for good the first time its part is pressed; an edited wear has none.
  const stampHint = useHint(!isEditing && initialDraft.stampIds.length === 0);
  const dateHint = useHint(!isEditing);
  const { draft } = state;
  const date = parseDate(draft.date);
  const names = draft.stampIds.map((id) => byId.get(id)?.fragrance.name ?? "");
  const answers = QUESTIONS.flatMap((question) => draft.answers[question.id]);
  const isWritePending = save === "pending" || deleting === "pending";
  const isDirty = JSON.stringify(draft) !== JSON.stringify(initialDraft);
  const style = {
    "--wf-ticket-stamp": `${TICKET.stampWidth}rem`,
    "--wf-ticket-tilt": `${TICKET.tilt}deg`,
    "--wf-thumb": "4rem",
    "--wf-label-gap": `${CHIPS.labelGap}rem`,
    "--wf-chip-height": `${CHIPS.chipHeight}rem`,
    "--wf-pop": CHIPS.pop,
    "--wf-stub-peek": ROLL.peek,
    "--wf-stub-shift": `${ROLL.shift}em`,
    "--wf-motion": `${PICKER.duration}ms`,
    "--wf-rise": `${PICKER.rise}px`,
  } as CSSProperties;

  // Leaving with unsaved changes asks first, from a link elsewhere on the page too.
  useLeaveGuard((href) => {
    if (!isDirty || isWritePending) {
      return false;
    }

    setLeavePrompt({ from: "cancel", href });

    return true;
  });

  function toggle(next: Open) {
    if (next === "date") {
      dateHint.leave();
    }

    if (next === "picker") {
      stampHint.leave();
      setIsPickerOpenedHere(true);
    }

    setOpen(open === next ? "none" : next);
  }

  function closePicker() {
    setOpen("none");
    slotRef.current?.focus();
  }

  function requestClose(from: "close" | "cancel") {
    if (isDirty) {
      setLeavePrompt({ from, href: null });

      return;
    }

    onLeave();
  }

  function discardAndLeave() {
    const href = leavePrompt?.href;

    setLeavePrompt(null);

    if (href) {
      router.push(href);

      return;
    }

    onLeave();
  }

  // On success the panel's route changes and it closes, so only a failure needs handling here.
  async function handleSave() {
    setSave("pending");

    try {
      await onSave(draft);
    } catch {
      setSave("error");
    }
  }

  async function handleConfirmDelete() {
    setDeleting("pending");

    try {
      await onDelete?.();
    } catch {
      setDeleting("error");
    }
  }

  function renderPile() {
    const visible = draft.stampIds.slice(0, PILE_VISIBLE);

    return (
      <span className="wf-ticket__pile" style={{ "--wf-pile-count": visible.length, "--wf-pile-spread": PILE_SPREAD } as CSSProperties}>
        {visible.map((id, index) => {
          const stamp = byId.get(id);

          return stamp ? (
            <span
              key={id}
              className="wf-ticket__stamp"
              data-tilt={index % 2 === 0 ? "left" : "right"}
              style={{ "--wf-x": index * PILE_SPREAD } as CSSProperties}
            >
              <StampThumbnail stamp={stamp} />
            </span>
          ) : null;
        })}
      </span>
    );
  }

  const hiddenStamps = Math.max(0, draft.stampIds.length - PILE_VISIBLE);

  return (
    <>
      <PanelHeader
        title={isEditing ? "Edit wear" : "New wear"}
        closeRef={closeRef}
        isCloseDisabled={isWritePending}
        onClose={() => requestClose("close")}
      />
      <div className="wf-body wf-ticket-version" style={style} inert={isWritePending}>
        {stampHint.phase !== "gone" && (
          <TicketHints kind="stamp" isLeaving={stampHint.phase === "leaving"} onLeft={stampHint.onLeft} />
        )}
        <div className="wf-ticket">
          <span className="tk-paper" aria-hidden="true" />
          {/* The "+N" sits beside the button, not in it, so the button's name doesn't have to repeat it (WCAG 2.5.3). */}
          <span className="wf-ticket__slot-wrap">
          <button
            ref={slotRef}
            type="button"
            className="wf-ticket__slot"
            aria-expanded={open === "picker"}
            aria-label={names.length ? `Fragrance: ${NAME_LIST.format(names)}. Change` : "Pick a fragrance"}
            onClick={() => toggle("picker")}
          >
            {draft.stampIds.length === 0 ? (
              <span className="wf-ticket__empty-stamp" aria-hidden="true">
                <span>+</span>
              </span>
            ) : (
              renderPile()
            )}
          </button>
          {hiddenStamps > 0 && (
            <span className="wf-ticket__more" aria-hidden="true">
              +{hiddenStamps}
            </span>
          )}
          </span>
          <div className="wf-ticket__body">
            {names.length > 0 && <span className="wf-ticket__names">{shortNames(names)}</span>}
            {answers.length > 0 && (
              <ul className="wl-emoji-tags">
                {answers.map((answer) => (
                  <li key={answer} className="wl-emoji-tag wf-ticket__tag">
                    <span aria-hidden="true">{EMOJI[answer]}</span>
                    {capitalise(answer)}
                  </li>
                ))}
              </ul>
            )}
            <textarea
              className="wf-ticket__note"
              aria-label="Note"
              rows={1}
              placeholder="Add a note…"
              value={draft.note}
              onChange={(event) => state.setNote(event.target.value)}
            />
          </div>
          <button
            type="button"
            ref={stubRef}
            className="wf-ticket__stub"
            aria-expanded={open === "date"}
            onClick={() => toggle("date")}
          >
            {/* The name is built from the visible date, so voice control users can say what they see. */}
            <VisuallyHidden>Date: </VisuallyHidden>
            <span className="tk-date">
              <span className="tk-date__weekday">{date.toLocaleDateString("en-GB", { weekday: "short" })}</span>
              <span className="tk-date__day wf-roll">
                <span className="wf-roll__neighbour" data-side="before" aria-hidden="true">
                  {shiftDay(date, -1)}
                </span>
                <span className="wf-roll__current">{date.getDate()}</span>
                <span className="wf-roll__neighbour" data-side="after" aria-hidden="true">
                  {shiftDay(date, 1)}
                </span>
              </span>
              <span className="tk-date__month">{date.toLocaleDateString("en-GB", { month: "short" })}</span>
            </span>
            <VisuallyHidden>. Change</VisuallyHidden>
          </button>
        </div>
        {dateHint.phase !== "gone" && (
          <TicketHints kind="date" isLeaving={dateHint.phase === "leaving"} onLeft={dateHint.onLeft} />
        )}

        {/* Opens left of the stub with its top edge on the ticket's. Pressing the stub again toggles it, so presses on it don't count as outside. */}
        <Popover
          triggerRef={stubRef}
          isOpen={open === "date"}
          placement="left top"
          offset={OVERLAY_OFFSET}
          className={`${surfaceStyles.surface} wf-date-popover`}
          shouldCloseOnInteractOutside={(element) => !stubRef.current?.contains(element)}
          onOpenChange={(isOpen) => setOpen(isOpen ? "date" : "none")}
        >
          <Dialog aria-label="Choose a date" className="wf-date-popover__dialog">
            <Calendar
              value={draft.date}
              onChange={(next) => {
                state.setDate(next);
                setOpen("none");
              }}
            />
          </Dialog>
        </Popover>

        {/* In place: the picker takes the answers' place under the ticket; each fades up as it comes in. */}
        {open === "picker" ? (
          <div key="picker" className="wf-swap" role="group" aria-label="Pick fragrances">
            <FragrancePicker
              collection={collection}
              recentIds={recentIds}
              state={state}
              isSearchFocused={isPickerOpenedHere}
              showPile={false}
              searchAction={<Button onPress={closePicker}>Done</Button>}
            />
          </div>
        ) : (
          <div key="answers" className="wf-ticket__answers wf-swap" data-tint="Pastel" data-motion="On">
            {QUESTIONS.map((question) => (
              <QuestionGroup key={question.id} id={question.id} state={state} />
            ))}
          </div>
        )}
      </div>
      <div className="wf-footer">
        {save === "error" && (
          <div className="wf-footer__message">
            <Message kind="alert">Couldn't save this wear. Check your connection and try again.</Message>
          </div>
        )}
        {isEditing && (
          <span ref={deleteRef} className="wf-footer__delete">
            <Button variant="text" isDisabled={isWritePending} onPress={() => setDeleting("confirming")}>
              Delete
            </Button>
          </span>
        )}
        <span ref={cancelRef}>
          <Button variant="text" isDisabled={isWritePending} onPress={() => requestClose("cancel")}>
            Cancel
          </Button>
        </span>
        <Button isDisabled={draft.stampIds.length === 0 || deleting === "pending"} isPending={save === "pending"} onPress={handleSave}>
          {isEditing ? "Save" : "Log wear"}
        </Button>
      </div>

      <ConfirmPopover
        triggerRef={deleteRef}
        isOpen={deleting !== "idle"}
        title="Delete this wear?"
        placement="top start"
        actions={
          <>
            <Button variant="secondary" isDisabled={deleting === "pending"} onPress={() => setDeleting("idle")}>
              Cancel
            </Button>
            <Button isPending={deleting === "pending"} onPress={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
        onOpenChange={(isOpen) => !isOpen && deleting !== "pending" && setDeleting("idle")}
      >
        {deleting === "error" ? (
          <Message kind="alert">Couldn't delete this wear. Try again.</Message>
        ) : (
          <p>It goes from Scend of the day. Your stamps stay in the collection.</p>
        )}
      </ConfirmPopover>

      <ConfirmPopover
        triggerRef={leavePrompt?.from === "close" ? closeRef : cancelRef}
        isOpen={leavePrompt !== null}
        title={isEditing ? "Discard your changes?" : "Discard this wear?"}
        placement={leavePrompt?.from === "close" ? "bottom end" : "top"}
        actions={
          <>
            <Button variant="secondary" onPress={() => setLeavePrompt(null)}>
              Keep editing
            </Button>
            <Button onPress={discardAndLeave}>Discard</Button>
          </>
        }
        onOpenChange={(isOpen) => !isOpen && setLeavePrompt(null)}
      >
        <p>{isEditing ? "Your changes to this wear aren't saved." : "You haven't logged it yet."}</p>
      </ConfirmPopover>
    </>
  );
}
