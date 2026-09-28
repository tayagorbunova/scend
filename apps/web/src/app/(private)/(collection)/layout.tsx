import type { PropsWithChildren } from "react";
import type { StampList } from "@scend/contracts";
import { fetchApiFromServer } from "@/lib/fetch-api-from-server";
import { requireSession } from "@/lib/require-session";
import { Logo } from "@/ui/logo";
import { CollectionShell, ProfileLink, StampGrid, StampsProvider } from "./_components";
import styles from "./collection-layout.module.css";
import "./collection-transitions.css";

export default async function CollectionLayout({ children }: PropsWithChildren) {
  const { user } = await requireSession();

  const response = await fetchApiFromServer("/stamps");

  if (!response.ok) {
    throw new Error("Could not load your stamps.");
  }

  const { items } = (await response.json()) as StampList;
  const savedStamps = items.filter((stamp) => stamp.status === "saved");

  return (
    <CollectionShell className={styles.page}>
      <StampsProvider stamps={items}>
        <header className={styles.rail}>
          <Logo />
          <ProfileLink name={user.name} />
        </header>
        <div className={styles.aside}>{children}</div>
        <main className={styles.main}>
          <StampGrid stamps={savedStamps} />
        </main>
      </StampsProvider>
    </CollectionShell>
  );
}
