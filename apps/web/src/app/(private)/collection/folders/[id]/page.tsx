import { FolderPageTitle, FolderStampGrid } from "@/features/collection/server";

export default async function Folder({ params }: PageProps<"/collection/folders/[id]">) {
  const { id } = await params;

  return (
    <>
      <FolderPageTitle id={id} page="folder" />
      <FolderStampGrid id={id} />
    </>
  );
}
