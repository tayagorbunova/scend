import { SidePanel } from "@/components/side-panel/side-panel";

export default function Layout({ children }: LayoutProps<"/">) {
  return <SidePanel>{children}</SidePanel>;
}
