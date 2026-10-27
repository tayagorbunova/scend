"use client";

import type { Stamp } from "@scend/contracts";
import { EditorScreen } from "../editor-screen/editor-screen";
import { EditorProvider } from "../../state/editor-provider";
import { createEditorState } from "../../state/editor-state";

type ExistingStampEditorProps = {
  stamp: Stamp;
};

export function ExistingStampEditor({ stamp }: ExistingStampEditorProps) {
  return (
    <EditorProvider key={stamp.id} createInitialState={() => createEditorState(stamp)}>
      <EditorScreen editedStamp={{ kind: "existing", stamp }} />
    </EditorProvider>
  );
}
