"use client";

import type { Stamp } from "@scend/contracts";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { removeQueryIfUnused } from "@/lib/query/remove-query-if-unused";
import { editedStampQuery } from "@/lib/stamps/stamp-queries";
import { DocumentTitle } from "@/components/document-title/document-title";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { createEditorState } from "../../../helpers/editor-artwork";

type ExistingStampEditorProps = {
  id: Stamp["id"];
};

export function ExistingStampEditor({ id }: ExistingStampEditorProps) {
  const queryClient = useQueryClient();
  const stamp = useSuspenseQuery(editedStampQuery(id)).data;

  useEffect(() => {
    const queryKey = editedStampQuery(id).queryKey;

    return () => {
      // A tick later, so a remount right away (Strict Mode) keeps using the same copy.
      setTimeout(() => removeQueryIfUnused(queryClient, queryKey));
    };
  }, [queryClient, id]);

  return (
    <>
      <DocumentTitle>{stamp.fragrance.name}</DocumentTitle>
      <EditorProvider key={stamp.id} createInitialState={() => createEditorState(stamp)}>
        <EditorScreen editedStamp={{ kind: "existing", stamp }} />
      </EditorProvider>
    </>
  );
}
