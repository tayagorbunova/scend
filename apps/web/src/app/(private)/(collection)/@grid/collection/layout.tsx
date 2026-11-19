import { FolderTransition, Shelf } from "@/features/collection";
import { getEnvelopeDrafts, getFolders } from "@/features/collection/server";

export default async function Layout({ children }: LayoutProps<"/collection">) {
  const [drafts, folders] = await Promise.all([getEnvelopeDrafts(), getFolders()]);

  return (
    <>
      <Shelf drafts={drafts} folders={folders.items} />
      <FolderTransition>{children}</FolderTransition>
    </>
  );
}
