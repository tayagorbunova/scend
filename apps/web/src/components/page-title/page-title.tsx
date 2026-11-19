"use client";

import { usePanel } from "@/lib/panel/use-panel";
import { DocumentTitle } from "../document-title/document-title";

type PageTitleProps = {
  children: string;
};

export function PageTitle({ children }: PageTitleProps) {
  const panel = usePanel();

  if (panel) {
    return null;
  }

  return <DocumentTitle>{children}</DocumentTitle>;
}
