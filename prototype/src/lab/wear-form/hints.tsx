import type { CSSProperties, TransitionEvent } from "react";

const TEXT = { stamp: "Pick a fragrance", date: "Change the date" };

// Settled in the Bubbles round.
const BUBBLE = { fill: "Pink", textSize: 0.8125 };

type TicketHintsProps = {
  kind: "stamp" | "date";
  isLeaving?: boolean;
  onLeft?: () => void;
};

// Speech bubbles outside the empty ticket: the stamp's above, pointing down at the slot; the date's below, pointing up at the stub.
export function TicketHints({ kind, isLeaving = false, onLeft }: TicketHintsProps) {
  const style = {
    "--wf-hint-size": `${BUBBLE.textSize}rem`,
  } as CSSProperties;

  function handleTransitionEnd(event: TransitionEvent<HTMLSpanElement>) {
    if (event.target === event.currentTarget && event.propertyName === "grid-template-rows") {
      onLeft?.();
    }
  }

  return (
    <span
      className="wf-hints"
      data-place={kind === "stamp" ? "above" : "below"}
      data-leaving={isLeaving || undefined}
      data-fill={BUBBLE.fill}
      style={style}
      aria-hidden="true"
      onTransitionEnd={handleTransitionEnd}
    >
      <span className="wf-hints__clip">
        <span className="wf-hint" data-kind={kind}>
          {TEXT[kind]}
        </span>
      </span>
    </span>
  );
}
