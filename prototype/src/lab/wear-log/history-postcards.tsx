import type { CSSProperties } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { CHOICE_TINTS } from "../wear-log-pickers/choice-tints";
import type { Wear } from "./mock-wears";
import { TYPE_INK, marksFor, seededRandom } from "./answer-marks";
import { InkFilter } from "./postmarks";
import { LoadMore, formatDay, parseDate, type SavedStamp, type WearLog } from "./shared";

type Slot = { left: number; top: number; width: number; rotate: number };

// Positions in % of the tile; the stamps and the text own the top of it.
const SLOTS: Record<keyof typeof TYPE_INK, Slot> = {
  weather: { left: 52, top: 32, width: 44, rotate: 10 },
  occasion: { left: 2, top: 38, width: 66, rotate: -5 },
  mood: { left: 28, top: 56, width: 66, rotate: 7 },
  time: { left: 2, top: 72, width: 58, rotate: -9 },
};

function shortDay(date: string) {
  const label = formatDay(date);

  return label === "Today" || label === "Yesterday"
    ? label
    : parseDate(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

type PostcardProps = {
  wear: Wear;
  byId: Map<string, SavedStamp>;
  inkByAnswer: boolean;
  scatter: number;
  onEdit: () => void;
};

function Postcard({ wear, byId, inkByAnswer, scatter, onEdit }: PostcardProps) {
  const random = seededRandom(wear.id);
  const names = wear.stampIds.map((id) => byId.get(id)?.fragrance.name ?? "Deleted stamp");

  return (
    <li className="wl-pc" style={{ "--wl-pc-tilt": `${random() * 3 * scatter}deg` } as CSSProperties}>
      <div className="wl-pc__top">
        <span className="wl-pc__stamps" data-count={Math.min(wear.stampIds.length, 3)}>
          {wear.stampIds.slice(0, 3).map((id) => {
            const stamp = byId.get(id);

            return stamp ? (
              <span key={id} className="wl-pc__stamp">
                <StampThumbnail stamp={stamp} />
              </span>
            ) : null;
          })}
        </span>
        <span className="wl-pc__text">
          <span className="wl-pc__date">{shortDay(wear.date)}</span>
          <span className="wl-pc__name">{names.join(" + ")}</span>
          {wear.note && <span className="wl-pc__note">{wear.note}</span>}
        </span>
      </div>
      <div className="wl-pc__marks">
        {marksFor(wear).map(({ kind, option, mark }) => {
          const slot = SLOTS[kind];
          const style = {
            "--wl-pc-ink": inkByAnswer ? `oklch(from ${CHOICE_TINTS[option]} 0.5 calc(c * 2.8) h)` : TYPE_INK[kind],
            left: `${slot.left + random() * 12 * scatter}%`,
            top: `${slot.top + random() * 8 * scatter}%`,
            width: `calc(${slot.width}% * var(--wl-pc-mark))`,
            rotate: `${slot.rotate * scatter * 2 + random() * 20 * scatter}deg`,
          } as CSSProperties;

          return (
            <span key={kind} className="wl-pc__mark" data-kind={kind} style={style}>
              {mark}
            </span>
          );
        })}
      </div>
      <button type="button" className="wl-wear__open" aria-label={`Edit wear of ${names.join(" and ")}`} onClick={onEdit} />
    </li>
  );
}

type PostcardsHistoryProps = {
  log: WearLog;
  byId: Map<string, SavedStamp>;
  inkByAnswer: boolean;
  hasTexture: boolean;
  scatter: number;
};

export function PostcardsHistory({ log, byId, inkByAnswer, hasTexture, scatter }: PostcardsHistoryProps) {
  return (
    <section className="wl-history" aria-labelledby="wl-history-title" data-texture={hasTexture}>
      <InkFilter />
      <h2 id="wl-history-title" className="wl-history__title">
        History
      </h2>
      <ul className="wl-pc-grid">
        {log.days.flatMap((day) =>
          day.wears.map((wear) => (
            <Postcard
              key={wear.id}
              wear={wear}
              byId={byId}
              inkByAnswer={inkByAnswer}
              scatter={scatter}
              onEdit={() => log.startEditing(wear)}
            />
          )),
        )}
      </ul>
      <LoadMore hasMore={log.hasMore} isLoading={log.isLoadingMore} onLoadMore={log.loadMore} />
    </section>
  );
}
