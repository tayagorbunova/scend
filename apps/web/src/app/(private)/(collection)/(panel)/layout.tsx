import { CollectionPanel } from "@/features/collection";

export default function Layout({ children }: LayoutProps<"/">) {
  return <CollectionPanel>{children}</CollectionPanel>;
}
