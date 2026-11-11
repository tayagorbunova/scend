import { WEAR_NOTE_MAX_LENGTH, type Stamp, type WriteWearRequest } from "@scend/contracts";
import type { Ref } from "react";
import { Callout } from "@/ui/callout";
import { formatNames, listNames } from "../../helpers/format-names";
import { DateStub } from "../date-stub/date-stub";
import { StampPile } from "../stamp-pile/stamp-pile";
import { Ticket } from "../ticket/ticket";
import { WearTags } from "../wear-tags/wear-tags";
import styles from "./fillable-ticket.module.css";

const PILE_SHOWN = 4;

type FillableTicketProps = {
  slotRef: Ref<HTMLButtonElement>;
  stubRef: Ref<HTMLButtonElement>;
  draft: WriteWearRequest;
  stamps: Stamp[];
  isPickerOpen: boolean;
  isCalendarOpen: boolean;
  isStampHintOpen: boolean;
  isDateHintOpen: boolean;
  onSlotPress: () => void;
  onStubPress: () => void;
  onNoteChange: (note: WriteWearRequest["note"]) => void;
};

export function FillableTicket({
  slotRef,
  stubRef,
  draft,
  stamps,
  isPickerOpen,
  isCalendarOpen,
  isStampHintOpen,
  isDateHintOpen,
  onSlotPress,
  onStubPress,
  onNoteChange,
}: FillableTicketProps) {
  const names = stamps.map((stamp) => stamp.fragrance.name);
  const hiddenCount = stamps.length - PILE_SHOWN;
  let slotLabel = "Pick a fragrance";
  let slotContent = (
    <span className={styles.empty} aria-hidden="true">
      <svg className={styles.plus} viewBox="0 0 24 24">
        <path d="M12 4v16M4 12h16" />
      </svg>
    </span>
  );

  if (stamps.length > 0) {
    slotLabel = `Fragrance: ${listNames(names)}. Change`;
    slotContent = <StampPile stamps={stamps.slice(0, PILE_SHOWN)} />;
  }

  return (
    <div className={styles.frame}>
      <div className={styles.stampHint}>
        <Callout placement="top" align="start" isOpen={isStampHintOpen}>
          Pick a fragrance
        </Callout>
      </div>
      <Ticket
        stub={
          <DateStub
            ref={stubRef}
            wornOn={draft.wornOn}
            isExpanded={isCalendarOpen}
            onPress={onStubPress}
          />
        }
      >
        <div className={styles.layout}>
          <span className={styles.slotFrame}>
            <button
              ref={slotRef}
              type="button"
              className={styles.slot}
              aria-label={slotLabel}
              aria-expanded={isPickerOpen}
              onClick={onSlotPress}
            >
              {slotContent}
            </button>
            {hiddenCount > 0 && (
              <span className={styles.more} aria-hidden="true">
                +{hiddenCount}
              </span>
            )}
          </span>
          <div className={styles.body}>
            {names.length > 0 && <p className={styles.names}>{formatNames(names)}</p>}
            <WearTags wear={draft} />
            <textarea
              className={styles.note}
              aria-label="Note"
              placeholder="Add a note…"
              rows={1}
              maxLength={WEAR_NOTE_MAX_LENGTH}
              value={draft.note}
              onChange={(event) => onNoteChange(event.target.value)}
            />
          </div>
        </div>
      </Ticket>
      <div className={styles.dateHint}>
        <Callout placement="bottom" align="end" isOpen={isDateHintOpen}>
          Change the date
        </Callout>
      </div>
    </div>
  );
}
