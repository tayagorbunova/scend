import { headers } from "next/headers";
import type { PropsWithChildren } from "react";
import { PANEL_HEADER, readPanel } from "@/lib/panel/panel";
import { PrefetchedQueries } from "@/lib/query/prefetched-queries";
import { loadPanel } from "../../helpers/load-panel";

export async function PanelPrefetch({ children }: PropsWithChildren) {
  const panel = readPanel((await headers()).get(PANEL_HEADER));

  return <PrefetchedQueries loads={loadPanel(panel)}>{children}</PrefetchedQueries>;
}
