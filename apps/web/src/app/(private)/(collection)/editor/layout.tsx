import { EditorPanel } from "@/features/editor";

export default function Layout({ children }: LayoutProps<"/editor">) {
  return <EditorPanel>{children}</EditorPanel>;
}
