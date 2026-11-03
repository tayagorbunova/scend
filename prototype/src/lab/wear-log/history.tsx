import type { CSSProperties } from "react";
import { useExploration } from "../use-exploration";
import { Calendar } from "./calendar";
import { PostmarkedHistory } from "./history-postmarked";
import { PostcardsHistory } from "./history-postcards";
import { DayGroup, WearItem } from "./parts";
import { LoadMore, type SavedStamp, type WearLog } from "./shared";

type HistoryProps = {
  log: WearLog;
  byId: Map<string, SavedStamp>;
};

export function History({ log, byId }: HistoryProps) {
  const { current, values, key } = useExploration("wear-log-history");
  const style = {
    "--wl-cal-cell": `${values.cellHeight ?? 12}rem`,
    "--wl-cal-stamp": `${values.stampWidth ?? 3}rem`,
    "--wl-cal-fan": `${values.fan ?? 0}deg`,
    "--wl-pm-stamp": `${values.stampWidth ?? 4.5}rem`,
    "--wl-pm-tilt": `${values.tilt ?? 3}deg`,
    "--wl-pm-mark-size": values.markSize ?? 0.95,
    "--wl-pm-mark-x": values.markX ?? 0.45,
    "--wl-pm-mark-y": values.markY ?? 0.1,
    "--wl-pm-wave": values.waveLength ?? 0.9,
    "--wl-pm-spread-max": values.spread ?? 0.25,
    "--wl-pm-bg-opacity": values.backgroundMarks ?? 0.16,
    "--wl-pm-frame-inset": `${values.frameInset ?? 1.25}rem`,
    "--wl-pc-mark": values.markSize ?? 1,
    "--wl-pc-tile": `${values.tileWidth ?? 9.5}rem`,
  } as CSSProperties;
  const attributes = {
    "data-names": values.names,
    "data-ink": values.ink,
    "data-lines": values.lines,
    "data-card": values.card,
    "data-postmark": values.postmark,
    "data-frame": values.frame,
  };

  if (current !== "list") {
    return (
      <div key={key} style={style} {...attributes}>
        {current === "month" && <Calendar log={log} byId={byId} version="pile" expand={Number(values.expand)} />}
        {current === "week" && <Calendar log={log} byId={byId} version="week" expand={Number(values.expand)} />}
        {current === "postmarked" && (
          <PostmarkedHistory
            log={log}
            byId={byId}
            ink={String(values.ink)}
            centre={String(values.centre)}
            spread={Number(values.spread)}
            waveLength={Number(values.waveLength)}
            hasBackgroundMarks={Number(values.backgroundMarks) > 0}
          />
        )}
        {current === "postcards" && (
          <PostcardsHistory
            log={log}
            byId={byId}
            inkByAnswer={values.ink === "By answer"}
            hasTexture={values.texture === "On"}
            scatter={Number(values.scatter)}
          />
        )}
      </div>
    );
  }

  return (
    <section className="wl-history" aria-labelledby="wl-history-title">
      <h2 id="wl-history-title" className="wl-history__title">
        History
      </h2>
      {log.days.map((day) => (
        <DayGroup key={day.date} day={day}>
          {day.wears.map((wear) => (
            <WearItem key={wear.id} wear={wear} byId={byId} answerStyle="line" onEdit={() => log.startEditing(wear)} />
          ))}
        </DayGroup>
      ))}
      <LoadMore hasMore={log.hasMore} isLoading={log.isLoadingMore} onLoadMore={log.loadMore} />
    </section>
  );
}
