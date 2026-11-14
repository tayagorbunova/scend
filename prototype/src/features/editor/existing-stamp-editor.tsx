"use client";

import type { Stamp } from "@scend/contracts";
import { getBorderState } from "@/lab/stamp-border/border-states";
import { useExploration } from "@/lab/use-exploration";
import { EditorScreen } from "./editor-screen";
import { EditorProvider } from "./state/editor-provider";
import { createEditorState } from "./state/editor-state";

type ExistingStampEditorProps = {
  stamp: Stamp;
};

export function ExistingStampEditor({ stamp }: ExistingStampEditorProps) {
  const borderStates = useExploration("stamp-border");

  function createInitialState() {
    return { ...createEditorState(stamp), border: getBorderState(borderStates.current).border };
  }

  return (
    <EditorProvider key={`${stamp.id}:${borderStates.key}`} createInitialState={createInitialState}>
      <EditorScreen editedStamp={{ kind: "existing", stamp }} />
    </EditorProvider>
  );
}
