import type { StampList } from "@scend/contracts";
import { fetchApiFromServer } from "@/lib/fetch-api-from-server";
import { requireSession } from "@/lib/require-session";
import { Logo } from "@/ui/logo";
import { ProfileLink, StampGrid } from "./_components";
import styles from "./collection.module.css";

export default async function CollectionPage() {
  const { user } = await requireSession();

  const response = await fetchApiFromServer("/stamps");

  if (!response.ok) {
    throw new Error("Could not load your stamps.");
  }

  const { items } = (await response.json()) as StampList;
  const savedStamps = items.filter((stamp) => stamp.status === "saved");

  return (
    <div className={styles.page}>
      <header className={styles.rail}>
        <Logo />
        <ProfileLink name={user.name} />
      </header>
      <main className={styles.main}>
        <StampGrid stamps={savedStamps} />
      </main>
    </div>
  );
}
