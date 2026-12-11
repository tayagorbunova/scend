"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { FragranceView } from "@/lib/panel/panel";
import { stampQuery } from "@/lib/stamps/stamp-queries";
import { DocumentTitle } from "@/components/document-title/document-title";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { FragranceCardTabs } from "../fragrance-card-tabs/fragrance-card-tabs";
import { PanelContentTransition } from "../panel-content-transition/panel-content-transition";

type FragranceCardLayoutProps = {
  id: Stamp["id"];
  view: FragranceView;
  children: (view: FragranceView) => ReactNode;
};

export function FragranceCardLayout({ id, view, children }: FragranceCardLayoutProps) {
  const stamp = useSuspenseQuery(stampQuery(id)).data;

  return (
    <PanelContentTransition>
      <DocumentTitle>{stamp.fragrance.name}</DocumentTitle>
      <FragranceCard stamp={stamp}>
        <FragranceCardTabs fragranceId={stamp.id} view={view}>
          {children}
        </FragranceCardTabs>
      </FragranceCard>
    </PanelContentTransition>
  );
}
