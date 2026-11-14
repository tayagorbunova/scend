import type { ReactNode } from "react";
import { StampStack, WearNames, answerParts, formatDay, type Day, type SavedStamp } from "./shared";
import type { Wear } from "./wear";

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
