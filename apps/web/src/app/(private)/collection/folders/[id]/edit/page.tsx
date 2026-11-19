import { FolderFormPage, FolderPageTitle } from "@/features/collection/server";

export default async function EditFolder({ params }: PageProps<"/collection/folders/[id]/edit">) {
  const { id } = await params;

  return (
    <>
      <FolderPageTitle id={id} page="edit" />
      <FolderFormPage target={{ kind: "edit", id }} />
    </>
  );
}
