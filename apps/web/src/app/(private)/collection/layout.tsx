import { CreateStampLink } from "@/features/collection";
import { CollectionLayout } from "@/features/collection/server";
import { PanelHost } from "@/features/panels";

export default function Layout({ children }: LayoutProps<"/collection">) {
  const panel = (
    <PanelHost>
      <CreateStampLink />
    </PanelHost>
  );

  return <CollectionLayout panel={panel}>{children}</CollectionLayout>;
}
