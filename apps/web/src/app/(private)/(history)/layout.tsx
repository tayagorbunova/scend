import { PanelHost } from "@/features/panels";
import { HistoryLayout } from "@/features/wear-log/server";

export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <HistoryLayout>
      <PanelHost>{children}</PanelHost>
    </HistoryLayout>
  );
}
