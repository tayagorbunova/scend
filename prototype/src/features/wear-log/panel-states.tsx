import { Button } from "@/ui/button";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PanelHeader } from "./ticket-panel";

type PanelStateProps = {
  onLeave: () => void;
};

// While an edited wear loads, a ticket-shaped placeholder holds its place, like History's loading rows.
export function PanelLoading({ onLeave }: PanelStateProps) {
  return (
    <>
      <PanelHeader title="Edit wear" onClose={onLeave} />
      <div className="wf-body wf-ticket-version" aria-busy="true">
        <VisuallyHidden role="status">Loading this wear</VisuallyHidden>
        <div className="wf-ticket wf-ticket--skeleton" aria-hidden="true">
          <span className="tk-paper" />
          <span className="wf-skeleton wf-skeleton--stamp" />
          <span className="wf-skeleton-lines">
            <span className="wf-skeleton wf-skeleton--line" />
            <span className="wf-skeleton wf-skeleton--line wf-skeleton--short" />
          </span>
          <span className="wf-ticket__stub wf-ticket__stub--skeleton">
            <span className="wf-skeleton wf-skeleton--date" />
          </span>
        </div>
        <div className="wf-skeleton-chips" aria-hidden="true">
          {Array.from({ length: 3 }, (_, row) => (
            <span key={row} className="wf-skeleton-chips__row">
              <span className="wf-skeleton wf-skeleton--label" />
              <span className="wf-skeleton wf-skeleton--chips" />
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

// The wear was deleted, maybe in another tab, or the link is wrong.
export function PanelNotFound({ onLeave }: PanelStateProps) {
  return (
    <>
      <PanelHeader title="Edit wear" onClose={onLeave} />
      <div className="wf-body">
        <div className="wf-notice">
          <p className="wf-notice__title">This wear isn't in Scend of the day.</p>
          <p className="wf-notice__text">It may have been deleted in another tab.</p>
          <Button onPress={onLeave}>Back to Scend of the day</Button>
        </div>
      </div>
    </>
  );
}
