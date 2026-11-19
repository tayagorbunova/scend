import { FolderFormPage } from "@/features/collection/server";

export default async function Grid({ params }: PageProps<"/collection/folders/[id]/edit">) {
  const { id } = await params;

  return <FolderFormPage target={{ kind: "edit", id }} />;
}
