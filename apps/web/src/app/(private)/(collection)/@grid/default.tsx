import { DraftsShelf, getEnvelopeDrafts, SavedStampGrid } from "@/features/collection";

export default async function Grid() {
  return (
    <>
      <DraftsShelf drafts={await getEnvelopeDrafts()} />
      <SavedStampGrid />
    </>
  );
}
