import type { CSSProperties } from "react";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { groupByPeriod } from "./periods";
import { TicketEdge } from "./ticket";
import { EmojiTags } from "./phrases";
import { LoadMore, answerParts, formatDay, type SavedStamp, type WearLog } from "./shared";
import type { Wear } from "./wear";

const SKELETON_ROWS = 3;
const MAX_NAMES = 3;
const NAMES_BEFORE_MORE = 2;
const NAME_LIST = new Intl.ListFormat("en-GB", { type: "conjunction" });

// The edit button's label still lists every name, so screen readers hear the whole wear.
function shortNames(names: string[]) {
  if (names.length <= MAX_NAMES) {
    return NAME_LIST.format(names);
  }

  return NAME_LIST.format([
    ...names.slice(0, NAMES_BEFORE_MORE),
    `${names.length - NAMES_BEFORE_MORE} more`,
  ]);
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
  cardStampId?: string;
  onEdit: () => void;
};

const nameOf = (byId: Map<string, SavedStamp>, id: string) => byId.get(id)?.fragrance.name ?? "Deleted stamp";

// On a fragrance's own card, its stamp and name would repeat on every ticket, so only the other layers show.
function PostmarkedWear({ wear, byId, spread, cardStampId, onEdit }: PostmarkedWearProps) {
  const names = wear.stampIds.map((id) => nameOf(byId, id));
  const shown = cardStampId ? wear.stampIds.filter((id) => id !== cardStampId) : wear.stampIds;
  const shownNames = shortNames(shown.map((id) => nameOf(byId, id)));
  const pile = pileLayout(shown.length, spread);
  const firstLeansRight = shown.length > 0 && getTiltDirection(shown[0]!) === "right";
  const isBare = Boolean(cardStampId) && shown.length === 0 && answerParts(wear).length === 0 && !wear.note;

  return (
    <li
      className="wl-pm__wear tk"
      style={{ "--wl-pm-vt-name": `wl-wear-${wear.id}` } as CSSProperties}
    >
      <span className="tk-paper" aria-hidden="true" />
      {shown.length > 0 && (
      <span className="wl-pm__stamps">
        <span className="wl-pm__pile" style={{ "--wl-pm-last": pile.last } as CSSProperties}>
          {shown.map((id, index) => {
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
      )}
      <span className="wl-pm__body">
        {!cardStampId && <span className="wl-pm__names">{shownNames}</span>}
        {cardStampId && shown.length > 0 && (
          <span className="wl-pm__names">
            <span className="wl-layering__tag">Layered</span> with {shownNames}
          </span>
        )}
        {isBare && <span className="wl-pm__names">Worn</span>}
        <EmojiTags wear={wear} />
        {wear.note && <span className="wl-pm__note">“{wear.note}”</span>}
      </span>
      <TicketEdge wear={wear} />
      <button
        type="button"
        className="wl-wear__open"
        aria-label={`Edit wear of ${NAME_LIST.format(names)}, ${formatDay(wear.wornOn)}`}
        onClick={onEdit}
      />
    </li>
  );
}

function HistorySkeleton() {
  return (
    <div className="wl-pm__skeleton" aria-busy="true">
      <VisuallyHidden role="status">Loading your history</VisuallyHidden>
      <span className="tk-skeleton-title" aria-hidden="true">
        &nbsp;
      </span>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="wl-pm__skeleton-row tk" aria-hidden="true">
          <span className="tk-paper" />
          <span className="wl-pm__skeleton-stamp" />
          <span className="wl-pm__skeleton-lines">
            <span className="wl-pm__skeleton-line" />
            <span className="wl-pm__skeleton-line wl-pm__skeleton-line--short" />
          </span>
          <span className="tk-edge">
            <span className="tk-skeleton-date" />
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
  cardStampId?: string;
};

export function PostmarkedHistory({ log, byId, spread, cardStampId }: PostmarkedHistoryProps) {
  return (
    <section className="wl-history wl-history--pm" aria-labelledby="wl-history-title">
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
        groupByPeriod(log.days).map((group) => (
          <section key={group.key} className="wl-pm__day" aria-label={group.title}>
            <h3
              className="wl-pm__day-title"
              style={{ "--wl-pm-vt-name": `wl-day-${group.key}` } as CSSProperties}
            >
              {group.title}
            </h3>
            <ul className="wl-pm__wears">
              {group.wears.map((wear) => (
                <PostmarkedWear
                  key={wear.id}
                  wear={wear}
                  byId={byId}
                  spread={spread}
                  cardStampId={cardStampId}
                  onEdit={() => log.startEditing(wear)}
                />
              ))}
            </ul>
          </section>
        ))}
      {log.load === "ready" && log.days.length > 0 && (
        <LoadMore
          hasMore={log.hasMore}
          status={log.more}
          onLoadMore={log.loadMore}
          onRetry={log.retryMore}
        />
      )}
    </section>
  );
}
