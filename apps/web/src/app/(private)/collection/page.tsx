import type { StampList } from "@scend/contracts";
import { fetchApiFromServer } from "@/lib/fetch-api-from-server";
import { requireSession } from "@/lib/require-session";
import { ButtonLink } from "@/ui/button-link";
import { StampListSection } from "./_components";
import styles from "./collection.module.css";

export default async function CollectionPage() {
  await requireSession();

  const response = await fetchApiFromServer("/stamps");

  if (!response.ok) {
    throw new Error("Could not load your stamps.");
  }

  const { items } = (await response.json()) as StampList;
  const savedStamps = items.filter((stamp) => stamp.status === "saved");
  const drafts = items.filter((stamp) => stamp.status === "draft");

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <h1>Your stamps</h1>
        <ButtonLink href="/editor">Create a stamp</ButtonLink>
      </div>
      <StampListSection
        title="Collection"
        stamps={savedStamps}
        emptyMessage="No saved stamps yet."
      />
      <StampListSection title="Drafts" stamps={drafts} emptyMessage="No drafts yet." />
    </main>
  );
}
