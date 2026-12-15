"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useExploration } from "@/lab/use-exploration";
import { findHistoryFixture, seedHistory } from "@/lab/editor-history/history-fixtures";
import { editedStampQuery } from "@/lib/stamps/stamp-queries";
import { DocumentTitle } from "@/components/document-title/document-title";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { createEditorState } from "../../../helpers/editor-artwork";

type ExistingStampEditorProps = {
  id: Stamp["id"];
};

export function ExistingStampEditor({ id }: ExistingStampEditorProps) {
  const stamp = useSuspenseQuery(editedStampQuery(id)).data;
  const exploration = useExploration("editor-history");
  const fixture = findHistoryFixture(exploration.current);

  return (
    <>
      <DocumentTitle>{stamp.fragrance.name}</DocumentTitle>
      <EditorProvider
        key={`${stamp.id}:${exploration.key}`}
        createInitialState={() => seedHistory(createEditorState(stamp), fixture)}
      >
        <EditorScreen editedStamp={{ kind: "existing", stamp }} />
      </EditorProvider>
    </>
  );
}
