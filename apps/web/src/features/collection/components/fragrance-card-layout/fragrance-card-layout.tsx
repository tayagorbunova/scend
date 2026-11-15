import type { Stamp } from "@scend/contracts";
import type { PropsWithChildren } from "react";
import { getStamp } from "../../helpers/get-stamp";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { FragranceCardTabs } from "../fragrance-card-tabs/fragrance-card-tabs";
import { PanelContentTransition } from "../panel-content-transition/panel-content-transition";

type FragranceCardLayoutProps = PropsWithChildren<{
  id: Stamp["id"];
}>;

export async function FragranceCardLayout({ id, children }: FragranceCardLayoutProps) {
  const stamp = await getStamp(id);

  return (
    <PanelContentTransition>
      <FragranceCard stamp={stamp}>
        <FragranceCardTabs fragranceId={stamp.id}>{children}</FragranceCardTabs>
      </FragranceCard>
    </PanelContentTransition>
  );
}
