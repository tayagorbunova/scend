import type { Perfume, UploadedPhoto } from "@scend/contracts";
import { useEditorFont } from "../canvas/use-editor-font";
import { EditorScreen } from "../editor-screen";
import { EditorProvider } from "../state/editor-provider";
import { buildStartingState } from "./build-starting-state";
import { countTextLines } from "./count-text-lines";
import { STAMP_TEMPLATE } from "./stamp-template";

type StartingStampEditorProps = {
  perfume: Perfume;
  cutout: UploadedPhoto | null;
};

export function StartingStampEditor({ perfume, cutout }: StartingStampEditorProps) {
  const fontStatus = useEditorFont();

  if (fontStatus === "loading") {
    return null;
  }

  function createStartingState() {
    return buildStartingState({
      perfume,
      cutout,
      date: new Date(),
      brandLineCount: countTextLines(perfume.brand.name, STAMP_TEMPLATE.texts.brand.fontSize),
    });
  }

  return (
    <EditorProvider createInitialState={createStartingState}>
      <EditorScreen perfume={perfume} placeholderUrl={null} shouldFocusHeading />
    </EditorProvider>
  );
}
