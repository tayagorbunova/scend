import type { Metadata } from "next";
import { getSavedStamps, getStamp, PanelContentTransition } from "@/features/collection";
import { NewWearPanel } from "@/features/wear-log";
import { fragranceLogPath } from "@/lib/routes";

export const metadata: Metadata = {
  title: "New wear",
};

export default async function Page({ params }: PageProps<"/fragrance/[id]/log/new">) {
  const { id } = await params;
  const [stamp, stamps] = await Promise.all([getStamp(id), getSavedStamps()]);

  return (
    <PanelContentTransition>
      <NewWearPanel
        stamps={stamps}
        pickedStampIds={[stamp.id]}
        returnHref={fragranceLogPath(stamp.id)}
      />
    </PanelContentTransition>
  );
}
