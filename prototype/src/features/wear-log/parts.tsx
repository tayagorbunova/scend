import type { Dispatch, ReactNode, SetStateAction } from "react";
import { MOODS, OCCASIONS, TEMPERATURES, TIMES_OF_DAY, WEATHER } from "./options";
import type { Wear } from "./mock-wears";
import {
  ChipGroup,
  StampStack,
  WearNames,
  answerParts,
  formatDay,
  single,
  type Day,
  type Draft,
  type SavedStamp,
} from "./shared";

export type QuestionId = "occasion" | "moods" | "weather" | "temperature" | "timeOfDay";

type QuestionProps = {
  id: QuestionId;
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  label?: string;
};

export function Question({ id, draft, setDraft, label }: QuestionProps) {
  switch (id) {
    case "occasion":
      return (
        <ChipGroup
          label={label ?? "Occasion"}
          options={OCCASIONS}
          selected={single(draft.occasion)}
          isMultiple={false}
          onChange={([value]) => setDraft((current) => ({ ...current, occasion: value ?? null }))}
        />
      );
    case "moods":
      return (
        <ChipGroup
          label={label ?? "Mood"}
          options={MOODS}
          selected={draft.moods}
          isMultiple
          onChange={(moods) => setDraft((current) => ({ ...current, moods }))}
        />
      );
    case "weather":
      return (
        <ChipGroup
          label={label ?? "Weather"}
          options={WEATHER}
          selected={draft.weather}
          isMultiple
          onChange={(weather) => setDraft((current) => ({ ...current, weather }))}
        />
      );
    case "temperature":
      return (
        <ChipGroup
          label={label ?? "Temperature"}
          options={TEMPERATURES}
          selected={single(draft.temperature)}
          isMultiple={false}
          onChange={([value]) => setDraft((current) => ({ ...current, temperature: value ?? null }))}
        />
      );
    case "timeOfDay":
      return (
        <ChipGroup
          label={label ?? "Time of day"}
          options={TIMES_OF_DAY}
          selected={single(draft.timeOfDay)}
          isMultiple={false}
          onChange={([value]) => setDraft((current) => ({ ...current, timeOfDay: value ?? null }))}
        />
      );
  }
}

export const QUESTION_IDS: QuestionId[] = ["occasion", "moods", "weather", "temperature", "timeOfDay"];

type NoteFieldProps = {
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  label?: string;
};

export function NoteField({ draft, setDraft, label = "Note" }: NoteFieldProps) {
  return (
    <label className="wl-note">
      <span className="wl-question__label">
        {label} <span className="wl-question__hint">· only you see it</span>
      </span>
      <textarea
        className="wl-note__field"
        rows={3}
        value={draft.note}
        placeholder="How did it feel today?"
        onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
      />
    </label>
  );
}

type WearItemProps = {
  wear: Wear;
  byId: Map<string, SavedStamp>;
  answerStyle: "line" | "tags";
  withEmoji?: boolean;
  cardStampId?: string;
  onEdit?: () => void;
};

export function WearItem({ wear, byId, answerStyle, withEmoji, cardStampId, onEdit }: WearItemProps) {
  const parts = answerParts(wear, withEmoji);
  const others = cardStampId ? wear.stampIds.filter((id) => id !== cardStampId) : [];

  return (
    <li
      className="wl-wear"
      data-layered={wear.stampIds.length > 1}
      data-on-card={Boolean(cardStampId)}
      data-clickable={Boolean(onEdit)}
    >
      {!cardStampId && <StampStack stampIds={wear.stampIds} byId={byId} />}
      <div className="wl-wear__body">
        {!cardStampId && <WearNames stampIds={wear.stampIds} byId={byId} />}
        {others.length > 0 && (
          <p className="wl-layering">
            <span className="wl-layering__tag">Layered</span> with{" "}
            {others.map((id) => byId.get(id)?.fragrance.name ?? "a deleted stamp").join(" and ")}
          </p>
        )}
        {parts.length > 0 &&
          (answerStyle === "line" ? (
            <p className="wl-wear__answers">{parts.join(" · ")}</p>
          ) : (
            <ul className="wl-tags">
              {parts.map((part) => (
                <li key={part} className="wl-tag">
                  {part}
                </li>
              ))}
            </ul>
          ))}
        {cardStampId && parts.length === 0 && others.length === 0 && <p className="wl-wear__answers">Worn</p>}
        {wear.note && <p className="wl-wear__note">{wear.note}</p>}
      </div>
      {onEdit && (
        <button
          type="button"
          className="wl-wear__open"
          aria-label={`Edit wear of ${wear.stampIds.map((id) => byId.get(id)?.fragrance.name).join(" and ")}`}
          onClick={onEdit}
        />
      )}
    </li>
  );
}

type DayGroupProps = {
  day: Day;
  heading?: ReactNode;
  children: ReactNode;
};

export function DayGroup({ day, heading, children }: DayGroupProps) {
  return (
    <section className="wl-day" aria-label={formatDay(day.date)}>
      <h3 className="wl-day__title">{heading ?? formatDay(day.date)}</h3>
      <ul className="wl-day__wears">{children}</ul>
    </section>
  );
}
