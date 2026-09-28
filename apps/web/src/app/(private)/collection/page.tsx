import { requireSession } from "@/lib/require-session";
import { Logo } from "@/ui/logo";
import styles from "./collection.module.css";

export default async function CollectionPage() {
  await requireSession();

  return (
    <div className={styles.page}>
      <header>
        <Logo />
      </header>
      <main />
    </div>
  );
}
