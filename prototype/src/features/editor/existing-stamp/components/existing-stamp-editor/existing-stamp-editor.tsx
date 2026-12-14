"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useExploration } from "@/lab/use-exploration";
import { findTextFixture } from "@/lab/text-popover/text-fixtures";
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
  const exploration = useExploration("text-popover");
  const fixture = findTextFixture(exploration.current);

  return (
    <>
      <DocumentTitle>{stamp.fragrance.name}</DocumentTitle>
      <EditorProvider key={`${stamp.id}:${exploration.key}`} createInitialState={() => fixture.change(createEditorState(stamp))}>
        <EditorScreen editedStamp={{ kind: "existing", stamp }} />
      </EditorProvider>
    </>
  );
}
