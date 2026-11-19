"use client";

import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import type { FragranceView } from "@/lib/panel/panel";
import { stampQuery } from "@/lib/stamps/stamp-queries";
import { PageTitle } from "@/components/page-title/page-title";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { FragranceCardTabs } from "../fragrance-card-tabs/fragrance-card-tabs";
import { PanelContentTransition } from "../panel-content-transition/panel-content-transition";

type FragranceCardLayoutProps = PropsWithChildren<{
  id: Stamp["id"];
  view: FragranceView;
}>;

export function FragranceCardLayout({ id, view, children }: FragranceCardLayoutProps) {
  const stamp = useSuspenseQuery(stampQuery(id)).data;

  return (
    <PanelContentTransition>
      <PageTitle>{stamp.fragrance.name}</PageTitle>
      <FragranceCard stamp={stamp}>
        <FragranceCardTabs fragranceId={stamp.id} view={view}>
          {children}
        </FragranceCardTabs>
      </FragranceCard>
    </PanelContentTransition>
  );
}
