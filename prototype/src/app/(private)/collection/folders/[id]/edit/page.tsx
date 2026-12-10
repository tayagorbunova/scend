import { useParams } from "react-router";
import { FolderFormPage, FolderPageTitle } from "@/features/collection/server";

export default function EditFolder() {
  const { id = "" } = useParams();

  return (
    <>
      <FolderPageTitle id={id} page="edit" />
      <FolderFormPage target={{ kind: "edit", id }} />
    </>
  );
}
