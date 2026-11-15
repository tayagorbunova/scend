import { getSavedStamps } from "@/features/collection";
import { FragranceLog } from "@/features/wear-log";

export default async function Page({ params }: PageProps<"/fragrance/[id]/log">) {
  const [{ id }, stamps] = await Promise.all([params, getSavedStamps()]);

  return <FragranceLog fragranceId={id} stamps={stamps} />;
}
