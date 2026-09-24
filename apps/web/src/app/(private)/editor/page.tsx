import { requireSession } from "@/lib/require-session";
import { fraunces } from "@/styles/fonts";
import styles from "./page.module.css";
import { StampEditor } from "./_components";
import { StampEditorStoreProvider } from "./_components/stamp-editor/store";

export default async function EditorPage() {
  await requireSession();

  return (
    <main className={styles.page}>
      <h1 className={fraunces.className}>Stamp editor</h1>
      <StampEditorStoreProvider>
        <StampEditor />
      </StampEditorStoreProvider>
    </main>
  );
}
