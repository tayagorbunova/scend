import type { Fragrance, UploadedPhoto } from "@scend/contracts";
import { useEditorFont } from "../../../hooks/use-editor-font";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { buildStartingState } from "./build-starting-state";
import { countTextLines } from "./count-text-lines";
import { STAMP_TEMPLATE } from "./stamp-template";

type StartingStampEditorProps = {
  fragrance: Fragrance;
  cutout: UploadedPhoto | null;
};

export function StartingStampEditor({ fragrance, cutout }: StartingStampEditorProps) {
  const fontStatus = useEditorFont();

  if (fontStatus === "loading") {
    return null;
  }

  function createStartingState() {
    return buildStartingState({
      fragrance,
      cutout,
      date: new Date(),
      brandLineCount: countTextLines(fragrance.brand.name, STAMP_TEMPLATE.texts.brand.fontSize),
    });
  }

  return (
    <EditorProvider createInitialState={createStartingState}>
      <EditorScreen editedStamp={{ kind: "new", fragrance }} />
    </EditorProvider>
  );
}
