import { CollectionLayout } from "@/features/collection/server";
import { PanelHost } from "@/features/panels";

export default function Layout({ grid, children }: LayoutProps<"/">) {
  return (
    <CollectionLayout grid={grid}>
      <PanelHost>{children}</PanelHost>
    </CollectionLayout>
  );
}
