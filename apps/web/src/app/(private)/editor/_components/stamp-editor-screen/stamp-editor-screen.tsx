import type { StampDesign } from "@scend/contracts";
import { fraunces } from "@/styles/fonts";
import EditorActions from "../editor-actions/editor-actions";
import StampEditor from "../stamp-editor/stamp-editor";
import { StampEditorStoreProvider } from "../stamp-editor/store";
import type { EditedStamp } from "../types";
import styles from "./stamp-editor-screen.module.css";

type StampEditorScreenProps = {
  editedStamp: EditedStamp;
  initialDesign: StampDesign;
};

export default function StampEditorScreen({ editedStamp, initialDesign }: StampEditorScreenProps) {
  return (
    <main className={styles.page}>
      <h1 className={fraunces.className}>Stamp editor</h1>
      <StampEditorStoreProvider initialStamp={initialDesign}>
        <EditorActions editedStamp={editedStamp} initialDesign={initialDesign} />
        <StampEditor />
      </StampEditorStoreProvider>
    </main>
  );
}
