import { DraftsShelf, FolderTransition, getEnvelopeDrafts } from "@/features/collection";

export default async function Layout({ children }: LayoutProps<"/collection">) {
  return (
    <>
      <DraftsShelf drafts={await getEnvelopeDrafts()} />
      <FolderTransition>{children}</FolderTransition>
    </>
  );
}
