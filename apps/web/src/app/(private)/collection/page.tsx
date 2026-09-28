import { requireSession } from "@/lib/require-session";
import { Logo } from "@/ui/logo";
import { ProfileLink } from "./_components";
import styles from "./collection.module.css";

export default async function CollectionPage() {
  const { user } = await requireSession();

  return (
    <div className={styles.page}>
      <header className={styles.rail}>
        <Logo />
        <ProfileLink name={user.name} />
      </header>
      <main />
    </div>
  );
}
