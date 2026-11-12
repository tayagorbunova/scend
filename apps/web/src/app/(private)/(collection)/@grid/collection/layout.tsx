import { DraftsShelf, getEnvelopeDrafts } from "@/features/collection";

export default async function Layout({ children }: LayoutProps<"/collection">) {
  return (
    <>
      <DraftsShelf drafts={await getEnvelopeDrafts()} />
      {children}
    </>
  );
}
