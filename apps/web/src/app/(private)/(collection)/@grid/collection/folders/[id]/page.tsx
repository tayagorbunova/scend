import { FolderStampGrid } from "@/features/collection";

export default async function Grid({ params }: PageProps<"/collection/folders/[id]">) {
  const { id } = await params;

  return <FolderStampGrid id={id} />;
}
