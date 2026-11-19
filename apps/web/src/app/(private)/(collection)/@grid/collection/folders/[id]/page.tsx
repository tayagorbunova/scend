import { FolderStampGrid } from "@/features/collection/server";

export default async function Grid({ params }: PageProps<"/collection/folders/[id]">) {
  const { id } = await params;

  return <FolderStampGrid id={id} />;
}
