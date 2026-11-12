import { CreateStampLink } from "@/features/collection";

export default function CollectionPagesLayout({ children }: LayoutProps<"/collection">) {
  return (
    <>
      <CreateStampLink />
      {children}
    </>
  );
}
