import type { Fragrance, UploadedPhoto } from "@scend/contracts";
import { useEditorFont } from "../../../hooks/use-editor-font";
import { EditorScreen } from "../../../components/editor-screen/editor-screen";
import { EditorProvider } from "../../../state/editor-provider";
import { measureText } from "../../../helpers/measure-text";
import { buildStartingState } from "./build-starting-state";
import { STAMP_TEMPLATE } from "./stamp-template";

type StartingStampEditorProps = {
  fragrance: Fragrance;
  photo: UploadedPhoto | null;
};

export function StartingStampEditor({ fragrance, photo }: StartingStampEditorProps) {
  const fontStatus = useEditorFont();

  if (fontStatus === "loading") {
    return null;
  }

  function createStartingState() {
    return buildStartingState({
      fragrance,
      photo,
      date: new Date(),
      brandLineCount: measureText(fragrance.brand.name, STAMP_TEMPLATE.texts.brand.fontSize)
        .lineCount,
    });
  }

  return (
    <EditorProvider createInitialState={createStartingState}>
      <EditorScreen editedStamp={{ kind: "new", fragrance }} />
    </EditorProvider>
  );
}
