import { fraunces } from "@/styles/fonts";
import styles from "./page.module.css";
import StampEditor from "@/components/stamp-editor/stamp-editor";

export default function EditorPage() {
  return (
    <main className={`${styles.page} ${fraunces.variable}`}>
      <h1 className={fraunces.className}>Stamp editor</h1>
      <StampEditor />
    </main>
  );
}
