import type { Stamp } from "@scend/contracts";
import { ScendDiary } from "@/features/diary";
import { getStamp } from "../../helpers/get-stamp";
import { FragranceCard } from "../fragrance-card/fragrance-card";
import { PanelContentTransition } from "../panel-content-transition/panel-content-transition";

type FragranceCardPageProps = {
  id: Stamp["id"];
};

export async function FragranceCardPage({ id }: FragranceCardPageProps) {
  const stamp = await getStamp(id);

  return (
    <PanelContentTransition>
      <FragranceCard stamp={stamp}>
        <ScendDiary stampId={stamp.id} fragranceName={stamp.fragrance.name} />
      </FragranceCard>
    </PanelContentTransition>
  );
}
