"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { editedStampQuery } from "@/lib/stamps/stamp-queries";
import { PageTitle } from "@/components/page-title/page-title";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { createEditorState } from "../../../helpers/editor-artwork";

type ExistingStampEditorProps = {
  id: Stamp["id"];
};

export function ExistingStampEditor({ id }: ExistingStampEditorProps) {
  const stamp = useSuspenseQuery(editedStampQuery(id)).data;

  return (
    <>
      <PageTitle>{stamp.fragrance.name}</PageTitle>
      <EditorProvider key={stamp.id} createInitialState={() => createEditorState(stamp)}>
        <EditorScreen editedStamp={{ kind: "existing", stamp }} />
      </EditorProvider>
    </>
  );
}
