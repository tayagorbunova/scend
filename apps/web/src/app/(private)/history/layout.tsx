import { PanelHost } from "@/features/panels";
import { PanelPrefetch } from "@/features/panels/server";
import { HistoryLayout } from "@/features/wear-log/server";

export default function Layout({ children }: LayoutProps<"/history">) {
  const panel = (
    <PanelPrefetch>
      <PanelHost />
    </PanelPrefetch>
  );

  return <HistoryLayout panel={panel}>{children}</HistoryLayout>;
}
