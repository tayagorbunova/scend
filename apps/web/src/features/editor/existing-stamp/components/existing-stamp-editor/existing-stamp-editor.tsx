"use client";

import type { Stamp } from "@scend/contracts";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { createEditorState } from "../../../helpers/editor-artwork";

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
