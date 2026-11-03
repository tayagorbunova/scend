import { useEffect, useRef } from "react";
import { Button } from "@/ui/button";
import { IconButton } from "@/ui/icon-button";
import { CloseIcon } from "@/ui/icons";
import { PickerFrame } from "../wear-log-pickers/pickers";
import { NoteField, QUESTION_IDS, Question } from "./parts";
import { LayeringNote, StampPicker, formatDay, type SavedStamp, type WearLog } from "./shared";

type WearPanelProps = {
  log: WearLog;
  stamps: SavedStamp[];
  byId: Map<string, SavedStamp>;
};

export function WearPanel({ log, stamps, byId }: WearPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isEditing = log.drafting.kind === "edit";

  useEffect(() => {
    headingRef.current?.focus();
  }, [log.drafting]);

  return (
    <section id="wl-form-panel" className="wl-form-panel" aria-labelledby="wl-form-title">
      <div className="wl-form-panel__top">
        <IconButton label="Close" onPress={log.close}>
          <CloseIcon />
        </IconButton>
      </div>
      <div className="wl-form-panel__body">
        <header className="wl-form-panel__header">
          <h2 ref={headingRef} id="wl-form-title" className="wl-form-panel__title" tabIndex={-1}>
            {isEditing ? "Edit this wear" : "What are you wearing today?"}
          </h2>
          {isEditing && <p className="wl-form-panel__date">{formatDay(log.draft.date)}</p>}
        </header>
        <fieldset className="wl-question">
          <legend className="wl-question__label">
            <span className="wl-question__text">Fragrance</span>
            <span className="wl-question__hint"> · pick two or more to layer</span>
          </legend>
          <StampPicker
            stamps={stamps}
            selected={log.draft.stampIds}
            onChange={(stampIds) => log.setDraft((draft) => ({ ...draft, stampIds }))}
          />
          <LayeringNote stampIds={log.draft.stampIds} byId={byId} />
        </fieldset>
        <PickerFrame>
          {QUESTION_IDS.map((id) => (
            <Question key={id} id={id} draft={log.draft} setDraft={log.setDraft} />
          ))}
        </PickerFrame>
        <NoteField draft={log.draft} setDraft={log.setDraft} />
      </div>
      <div className="wl-form-panel__actions">
        <Button variant="text" onPress={log.close}>
          Cancel
        </Button>
        <Button isDisabled={log.draft.stampIds.length === 0} onPress={log.save}>
          {isEditing ? "Save" : "Log wear"}
        </Button>
      </div>
    </section>
  );
}
