import { getFolderMetadata } from "@/features/collection";

export async function generateMetadata({ params }: PageProps<"/collection/folders/[id]">) {
  const { id } = await params;

  return getFolderMetadata(id);
}

export default function Folder() {
  return null;
}
