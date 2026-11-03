import { Suspense } from "react";
import { Logo } from "@/ui/logo";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { AppNav } from "../app-nav/app-nav";
import { History } from "./history";
import { Prompt } from "./prompt";
import { useStampsById, useWearLog } from "./shared";
import { WearPanel } from "./wear-panel";
import "./wear-log.css";

function WearLogVersion() {
  const { stamps, byId } = useStampsById();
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
        <Prompt isOpen={isOpen} onPress={() => log.startNew()} />
        <History log={log} byId={byId} />
      </main>
      <div className="wl-aside">{isOpen && <WearPanel log={log} stamps={stamps} byId={byId} />}</div>
    </div>
  );
}

export default function WearLogPage() {
  return (
    <Suspense fallback={null}>
      <WearLogVersion />
    </Suspense>
  );
}
