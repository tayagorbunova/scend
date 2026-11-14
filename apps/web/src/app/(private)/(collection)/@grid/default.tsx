import { getEnvelopeDrafts, getFolders, SavedStampGrid, Shelf } from "@/features/collection";

export default async function Grid() {
  const [drafts, folders] = await Promise.all([getEnvelopeDrafts(), getFolders()]);

  return (
    <>
      <Shelf drafts={drafts} folders={folders.items} />
      <SavedStampGrid />
    </>
  );
}
