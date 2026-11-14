import { FolderTransition, getEnvelopeDrafts, getFolders, Shelf } from "@/features/collection";

export default async function Layout({ children }: LayoutProps<"/collection">) {
  const [drafts, folders] = await Promise.all([getEnvelopeDrafts(), getFolders()]);

  return (
    <>
      <Shelf drafts={drafts} folders={folders.items} />
      <FolderTransition>{children}</FolderTransition>
    </>
  );
}
