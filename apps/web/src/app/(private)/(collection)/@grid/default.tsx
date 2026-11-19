import { Shelf } from "@/features/collection";
import { getEnvelopeDrafts, getFolders, SavedStampGrid } from "@/features/collection/server";

export default async function Grid() {
  const [drafts, folders] = await Promise.all([getEnvelopeDrafts(), getFolders()]);

  return (
    <>
      <Shelf drafts={drafts} folders={folders.items} />
      <SavedStampGrid />
    </>
  );
}
