import { getEditFolderMetadata } from "@/features/collection";

export async function generateMetadata({ params }: PageProps<"/collection/folders/[id]/edit">) {
  const { id } = await params;

  return getEditFolderMetadata(id);
}

export default function EditFolder() {
  return null;
}
