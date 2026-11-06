import type { CSSProperties } from "react";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { Wear } from "./mock-wears";
import { EmojiTags } from "./phrases";
import { BoxMark, InkFilter, OvalMark, RingMark, ScallopMark } from "./postmarks";
import { LoadMore, formatDay, parseDate, type SavedStamp, type WearLog } from "./shared";

const DATE_INKS = [
  "oklch(32.75% 0.0816 273.63)",
  "oklch(57.06% 0.1573 14.43)",
  "oklch(70.57% 0.1307 87.14)",
  "oklch(55.11% 0.0769 203.3)",
  "oklch(42.7% 0.1206 272.69)",
  "oklch(52.84% 0.1346 317.04)",
];
const SKELETON_ROWS = 3;

function seededRandom(seed: string) {
  let state = [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;

    return state / 2 ** 32 - 0.5;
  };
}

function DateMark({ wear }: { wear: Wear }) {
  const random = seededRandom(`${wear.id}:date`);
  const date = parseDate(wear.date);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long" }).toUpperCase();
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase();
  const shapes = [
    <RingMark key="ring" top={weekday} bottom={`· ${date.getFullYear()} ·`} centre={day} />,
    <OvalMark key="oval" top={`· ${weekday} ·`} bottom={`· ${date.getFullYear()} ·`} centre={day} />,
    <BoxMark key="box" label={weekday} centre={day} />,
    <ScallopMark key="scallop" label={weekday} centre={day} />,
  ];
  const shape = shapes[Math.floor((random() + 0.5) * shapes.length)]!;
  const style = {
    "--wl-pm-ink": DATE_INKS[Math.floor((random() + 0.5) * DATE_INKS.length)],
    rotate: `${random() * 24}deg`,
  } as CSSProperties;

  return (
    <span className="wl-pm__date-mark" data-shape={shape.key} style={style} aria-hidden="true">
      {shape}
    </span>
  );
}

// Every stamp in the pile shares the same spread, so more stamps show narrower strips on the left.
function pileLayout(count: number, spread: number) {
  const step = count > 1 ? spread / (count - 1) : 0;

  return { step, last: (count - 1) * step };
}

type PostmarkedWearProps = {
  wear: Wear;
  byId: Map<string, SavedStamp>;
  spread: number;
  onEdit: () => void;
};

function PostmarkedWear({ wear, byId, spread, onEdit }: PostmarkedWearProps) {
  const names = wear.stampIds.map((id) => byId.get(id)?.fragrance.name ?? "Deleted stamp");
  const pile = pileLayout(wear.stampIds.length, spread);
  const firstLeansRight = getTiltDirection(wear.stampIds[0]!) === "right";

  return (
    <li className="wl-pm__wear" style={{ "--wl-pm-vt-name": `wl-wear-${wear.id}` } as CSSProperties}>
      <DateMark wear={wear} />
      <span className="wl-pm__stamps">
        <span className="wl-pm__pile" style={{ "--wl-pm-last": pile.last } as CSSProperties}>
          {wear.stampIds.map((id, index) => {
            const stamp = byId.get(id);

            return stamp ? (
              <span
                key={id}
                className="wl-pm__stamp"
                data-tilt={(index % 2 === 0) === firstLeansRight ? "right" : "left"}
                style={{ "--wl-pm-x": index * pile.step } as CSSProperties}
              >
                <StampThumbnail stamp={stamp} />
              </span>
            ) : null;
          })}
        </span>
      </span>
      <span className="wl-pm__body">
        <span className="wl-pm__names">{names.join(" + ")}</span>
        <EmojiTags wear={wear} />
        {wear.note && <span className="wl-pm__note">“{wear.note}”</span>}
      </span>
      <button
        type="button"
        className="wl-wear__open"
        aria-label={`Edit wear of ${names.join(" and ")}, ${formatDay(wear.date)}`}
        onClick={onEdit}
      />
    </li>
  );
}

function HistorySkeleton() {
  return (
    <div className="wl-pm__skeleton" aria-busy="true">
      <VisuallyHidden role="status">Loading your history</VisuallyHidden>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="wl-pm__skeleton-row" aria-hidden="true">
          <span className="wl-pm__skeleton-stamp" />
          <span className="wl-pm__skeleton-lines">
            <span className="wl-pm__skeleton-line" />
            <span className="wl-pm__skeleton-line wl-pm__skeleton-line--short" />
          </span>
        </div>
      ))}
    </div>
  );
}

type PostmarkedHistoryProps = {
  log: WearLog;
  byId: Map<string, SavedStamp>;
  spread: number;
};

export function PostmarkedHistory({ log, byId, spread }: PostmarkedHistoryProps) {
  return (
    <section className="wl-history wl-history--pm" aria-labelledby="wl-history-title">
      <InkFilter />
      <h2 id="wl-history-title" className="wl-history__title">
        History
      </h2>
      {log.load === "loading" && <HistorySkeleton />}
      {log.load === "failed" && (
        <div className="wl-pm__notice">
          <Message kind="alert">Couldn't load your history.</Message>
          <Button variant="secondary" onPress={log.retryLoad}>
            Try again
          </Button>
        </div>
      )}
      {log.load === "ready" && log.days.length === 0 && (
        <div className="wl-pm__notice">
          <p className="wl-pm__empty-title">Nothing logged yet.</p>
          <p className="wl-pm__empty-text">Press + to log what you're wearing today.</p>
        </div>
      )}
      {log.load === "ready" &&
        log.days.map((day) => (
          <section key={day.date} className="wl-pm__day" aria-label={formatDay(day.date)}>
            <h3 className="wl-pm__day-title" style={{ "--wl-pm-vt-name": `wl-day-${day.date}` } as CSSProperties}>
              {formatDay(day.date)}
            </h3>
            <ul className="wl-pm__wears">
              {day.wears.map((wear) => (
                <PostmarkedWear
                  key={wear.id}
                  wear={wear}
                  byId={byId}
                  spread={spread}
                  onEdit={() => log.startEditing(wear)}
                />
              ))}
            </ul>
          </section>
        ))}
      {log.load === "ready" && log.days.length > 0 && (
        <LoadMore hasMore={log.hasMore} status={log.more} onLoadMore={log.loadMore} onRetry={log.retryMore} />
      )}
    </section>
  );
}
