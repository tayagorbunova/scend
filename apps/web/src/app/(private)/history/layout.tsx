import { PanelHost } from "@/features/panels";
import { HistoryLayout } from "@/features/wear-log/server";

export default function Layout({ children }: LayoutProps<"/history">) {
  return <HistoryLayout panel={<PanelHost />}>{children}</HistoryLayout>;
}
