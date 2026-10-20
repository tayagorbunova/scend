"use client";

import type { Stamp } from "@scend/contracts";
import { EditorScreen } from "./editor-screen";
import { EditorProvider } from "./state/editor-provider";
import { createEditorState } from "./state/editor-state";

type ExistingStampEditorProps = {
  stamp: Stamp;
};

export function ExistingStampEditor({ stamp }: ExistingStampEditorProps) {
  return (
    <EditorProvider key={stamp.id} createInitialState={() => createEditorState(stamp)}>
      <EditorScreen perfume={stamp.perfume} placeholderUrl={stamp.thumbnailUrl} />
    </EditorProvider>
  );
}
