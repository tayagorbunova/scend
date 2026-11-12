import { CollectionLayout } from "@/features/collection";

export default function Layout({ grid, children }: LayoutProps<"/">) {
  return <CollectionLayout grid={grid}>{children}</CollectionLayout>;
}
