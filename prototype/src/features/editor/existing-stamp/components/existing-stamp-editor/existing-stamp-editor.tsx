"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useExploration } from "@/lab/use-exploration";
import { findGridFixture } from "@/lab/editor-grid/grid-fixtures";
import { setGridShown } from "@/lab/editor-grid/grid-store";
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
  const exploration = useExploration("editor-grid");
  const fixture = findGridFixture(exploration.current);

  useEffect(() => {
    setGridShown(fixture.isGridShown);
  }, [fixture]);

  function createFixtureState() {
    const state = createEditorState(stamp);

    return fixture.change ? fixture.change(state) : state;
  }

  return (
    <>
      <DocumentTitle>{stamp.fragrance.name}</DocumentTitle>
      <EditorProvider key={`${stamp.id}:${exploration.key}`} createInitialState={createFixtureState}>
        <EditorScreen editedStamp={{ kind: "existing", stamp }} />
      </EditorProvider>
    </>
  );
}
