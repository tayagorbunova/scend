import { ViewTransition } from "react";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { History } from "./history";
import { Prompt } from "./prompt";
import { useStampsById, useWearLog } from "./shared";
import { WearPanel } from "./wear-panel";
import "@/features/collection/collection-transitions.css";
import "@/features/editor/editor-transitions.css";
import "./wear-log.css";

const STAMP_WIDTH_REM = 6;
const LAYER_SPREAD = 0.15;

export function HistoryPage() {
  const { byId } = useStampsById();
  const log = useWearLog();
  const isOpen = log.drafting.kind !== "closed";

  return (
    <div className="wl-page" data-mode={isOpen ? "form" : "log"}>
      <div className="wl-rail" aria-hidden="true" />
      <main className="wl-main">
        <h1>
          <VisuallyHidden>Scend of the day</VisuallyHidden>
        </h1>
        <Prompt isOpen={isOpen} onOpen={log.startNew} />
        <History log={log} byId={byId} stampWidth={STAMP_WIDTH_REM} spread={LAYER_SPREAD} />
      </main>
      <div className="wl-aside">
        {isOpen && (
          <ViewTransition enter="editor-panel-rise" exit="editor-panel-sink" default="none">
            <WearPanel
              editedId={log.drafting.kind === "edit" ? log.drafting.id : null}
              wears={log.wears}
              onClose={log.close}
            />
          </ViewTransition>
        )}
      </div>
    </div>
  );
}
