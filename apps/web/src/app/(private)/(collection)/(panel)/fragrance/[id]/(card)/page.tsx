import { getStamp } from "@/features/collection";
import { ScendDiary } from "@/features/diary";

export default async function Page({ params }: PageProps<"/fragrance/[id]">) {
  const stamp = await getStamp((await params).id);

  return <ScendDiary stampId={stamp.id} fragranceName={stamp.fragrance.name} />;
}
