import { HistoryLayout } from "@/features/wear-log";

export default function Layout({ children }: LayoutProps<"/">) {
  return <HistoryLayout>{children}</HistoryLayout>;
}
