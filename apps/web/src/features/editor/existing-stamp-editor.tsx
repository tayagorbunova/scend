"use client";

import type { Stamp } from "@scend/contracts";
import { EditorScreen } from "./editor-screen";
import { EditorProvider } from "./state/editor-provider";

type ExistingStampEditorProps = {
  stamp: Stamp;
};

export function ExistingStampEditor({ stamp }: ExistingStampEditorProps) {
  return (
    <EditorProvider key={stamp.id} stamp={stamp}>
      <EditorScreen perfume={stamp.perfume} placeholderUrl={stamp.thumbnailUrl} />
    </EditorProvider>
  );
}
