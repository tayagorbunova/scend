import type { PropsWithChildren } from "react";
import { useDocumentTitle } from "@/lib/use-document-title";

type TitledProps = PropsWithChildren<{
  title: string;
}>;

export function Titled({ title, children }: TitledProps) {
  useDocumentTitle(title);

  return children;
}
