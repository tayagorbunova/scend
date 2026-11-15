import type { Metadata } from "next";
import { getSavedStamps, getStamp, PanelContentTransition } from "@/features/collection";
import { EditWearPanel } from "@/features/wear-log";
import { fragranceLogPath } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Edit wear",
};

export default async function Page({ params }: PageProps<"/fragrance/[id]/log/[wearId]">) {
  const { id, wearId } = await params;
  const [stamp, stamps] = await Promise.all([getStamp(id), getSavedStamps()]);

  return (
    <PanelContentTransition>
      <EditWearPanel wearId={wearId} stamps={stamps} returnHref={fragranceLogPath(stamp.id)} />
    </PanelContentTransition>
  );
}
