import { useEffect } from "react";
import { useEditorActions } from "@/features/editor/state/editor-provider";
import { useExploration } from "../use-exploration";
import { findEdgeFixture } from "./edge-fixtures";
import { startFrom } from "./edge-store";

export function useEdgeFixture() {
  const exploration = useExploration("stamp-edge");
  const actions = useEditorActions();
  const fixture = findEdgeFixture(exploration.current);

  useEffect(() => {
    startFrom(fixture.edge, fixture.size);
    actions.removeBorder();

    if (fixture.frame) {
      actions.setBorderKind(fixture.frame.kind);

      if (fixture.frame.thickness !== undefined) {
        actions.setBorderThickness(fixture.frame.thickness);
      }
    }
  }, [exploration.key, fixture, actions]);

  return { key: exploration.key, isPanelOpen: fixture.isPanelOpen ?? false };
}
