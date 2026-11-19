import { CreateStampLink } from "@/features/collection";
import { CollectionLayout } from "@/features/collection/server";
import { PanelHost } from "@/features/panels";
import { PanelPrefetch } from "@/features/panels/server";

export default function Layout({ children }: LayoutProps<"/collection">) {
  const panel = (
    <PanelPrefetch>
      <PanelHost>
        <CreateStampLink />
      </PanelHost>
    </PanelPrefetch>
  );

  return <CollectionLayout panel={panel}>{children}</CollectionLayout>;
}
