import { IconButton } from "@/ui/icon-button";
import { CloseIcon } from "@/ui/icons";
import type { WearLog } from "./shared";

type WearPanelProps = {
  log: WearLog;
};

export function WearPanel({ log }: WearPanelProps) {
  return (
    <section id="wl-form-panel" className="wl-form-panel" aria-label={log.drafting.kind === "edit" ? "Edit this wear" : "New wear"}>
      <div className="wl-form-panel__top">
        <IconButton label="Close" onPress={log.close}>
          <CloseIcon />
        </IconButton>
      </div>
    </section>
  );
}
