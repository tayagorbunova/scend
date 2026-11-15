import type { CSSProperties, ReactNode } from "react";
import { PostmarkedHistory } from "./history-postmarked";
import type { SavedStamp, WearLog } from "./shared";

type HistoryProps = {
  log: WearLog;
  byId: Map<string, SavedStamp>;
  stampWidth: number;
  spread: number;
  cardStampId?: string;
  lead?: ReactNode;
};

export function History({ log, byId, stampWidth, spread, cardStampId, lead }: HistoryProps) {
  const style = {
    "--wl-pm-stamp": `${stampWidth}rem`,
    "--wl-pm-spread-max": spread,
  } as CSSProperties;

  return (
    <div style={style}>
      <PostmarkedHistory log={log} byId={byId} spread={spread} cardStampId={cardStampId} lead={lead} />
    </div>
  );
}
