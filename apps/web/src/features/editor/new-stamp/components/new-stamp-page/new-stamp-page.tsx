import { PanelContentTransition } from "@/features/collection";
import { NewStamp } from "../new-stamp/new-stamp";

export function NewStampPage() {
  return (
    <PanelContentTransition>
      <NewStamp />
    </PanelContentTransition>
  );
}
