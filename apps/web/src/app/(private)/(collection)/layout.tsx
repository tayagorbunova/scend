import { CollectionLayout } from "@/features/collection";

export default function Layout({ children }: LayoutProps<"/">) {
  return <CollectionLayout>{children}</CollectionLayout>;
}
