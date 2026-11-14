"use client";

import { createContext, use, type PropsWithChildren } from "react";

const PanelReturnContext = createContext<string | null>(null);

type PanelReturnProviderProps = PropsWithChildren<{
  href: string;
}>;

export function PanelReturnProvider({ href, children }: PanelReturnProviderProps) {
  return <PanelReturnContext value={href}>{children}</PanelReturnContext>;
}

export function usePanelReturnHref() {
  const href = use(PanelReturnContext);

  if (href === null) {
    throw new Error("usePanelReturnHref must be used inside PanelReturnProvider");
  }

  return href;
}
