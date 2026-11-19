"use client";

import { useQueryClient } from "@tanstack/react-query";
import { startTransition, useEffect, useState, type PropsWithChildren } from "react";
import { writePanel } from "@/lib/panel/panel";
import { getPanelData, getPanelDataKey } from "@/lib/panel/panel-data";
import { usePanel } from "@/lib/panel/use-panel";
import { useIsHydrating } from "@/lib/use-is-hydrating";
import { SidePanel } from "@/components/side-panel/side-panel";
import { PanelBoundary } from "../panel-boundary/panel-boundary";
import { PanelContent } from "../panel-content/panel-content";

export function PanelHost({ children }: PropsWithChildren) {
  const panel = usePanel();
  const queryClient = useQueryClient();
  const isHydrating = useIsHydrating();
  const [canFetch, setCanFetch] = useState(!isHydrating);

  useEffect(() => {
    if (!canFetch) {
      startTransition(() => setCanFetch(true));
    }
  }, [canFetch]);

  if (!panel) {
    return children;
  }

  const isLoadedOnServer = getPanelData(panel).every(
    (data) => queryClient.getQueryData(getPanelDataKey(data)) !== undefined,
  );

  return (
    <SidePanel>
      {(isLoadedOnServer || canFetch) && (
        <PanelBoundary panelValue={writePanel(panel)}>
          <PanelContent panel={panel} />
        </PanelBoundary>
      )}
    </SidePanel>
  );
}
