import { fraunces } from "@/styles/fonts";
import styles from "./page.module.css";
import StampEditor from "./_stamp-editor/stamp-editor";
import { StampEditorStoreProvider } from "./_stamp-editor/store";

export default function EditorPage() {
  return (
    <main className={styles.page}>
      <h1 className={fraunces.className}>Stamp editor</h1>
      <StampEditorStoreProvider>
        <StampEditor />
      </StampEditorStoreProvider>
    </main>
  );
}
