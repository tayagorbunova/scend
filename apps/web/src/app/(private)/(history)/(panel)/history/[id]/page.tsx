import type { Metadata } from "next";
import { getSavedStamps } from "@/features/collection";
import { EditWearPanel } from "@/features/wear-log";

export const metadata: Metadata = {
  title: "Edit wear",
};

export default async function Page({ params }: PageProps<"/history/[id]">) {
  const [{ id }, stamps] = await Promise.all([params, getSavedStamps()]);

  return <EditWearPanel wearId={id} stamps={stamps} />;
}
