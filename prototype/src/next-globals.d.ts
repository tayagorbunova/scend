import type { ReactNode } from "react";

declare global {
  var process: { env: Record<string, string | undefined> };

  type LayoutProps<_Route extends string> = {
    children: ReactNode;
  };
}
