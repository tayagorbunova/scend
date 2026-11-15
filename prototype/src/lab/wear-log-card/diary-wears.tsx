import { EmojiTags } from "@/features/wear-log/phrases";
import { formatDay } from "@/features/wear-log/shared";
import { PencilIcon } from "@/ui/icons";
import { editLabel, otherNames, type WearListProps } from "./wear-names";

export function DiaryWears({ log, days, byId, cardStampId }: WearListProps) {
  return (
    <ol className="diary-wears">
      {days.flatMap((day) =>
        day.wears.map((wear) => {
          const others = otherNames(wear, byId, cardStampId);
          const label = formatDay(wear.wornOn);

          return (
            <li key={wear.id} className="diary-entry">
              <div className="diary-entry__top">
                <time className="diary-entry__date" dateTime={wear.wornOn}>
                  {label}
                </time>
                <button
                  type="button"
                  className="diary-action"
                  aria-label={editLabel(wear, byId, label)}
                  onClick={() => log.startEditing(wear)}
                >
                  <PencilIcon />
                </button>
              </div>
              <div className="diary-entry__body">
                {others && (
                  <p className="wl-layering">
                    <span className="wl-layering__tag">Layered</span> with {others}
                  </p>
                )}
                <EmojiTags wear={wear} />
                {wear.note && <p className="diary-entry__text">{wear.note}</p>}
              </div>
            </li>
          );
        }),
      )}
    </ol>
  );
}
