import { ViewTransition } from "react";
import { Logo } from "@/ui/logo";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { AppNav } from "@/lab/app-nav/app-nav";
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
      <header className="wl-rail">
        <Logo />
        <AppNav current="wear-log" />
      </header>
      <main className="wl-main">
        <h1>
          <VisuallyHidden>History</VisuallyHidden>
        </h1>
        <Prompt isOpen={isOpen} onOpen={log.startNew} />
        <History log={log} byId={byId} stampWidth={STAMP_WIDTH_REM} spread={LAYER_SPREAD} />
      </main>
      <div className="wl-aside">
        {isOpen && (
          <ViewTransition enter="editor-panel-rise" exit="editor-panel-sink" default="none">
            <WearPanel log={log} />
          </ViewTransition>
        )}
      </div>
    </div>
  );
}
