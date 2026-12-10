import { useParams } from "react-router";
import { FolderPageTitle, FolderStampGrid } from "@/features/collection/server";

export default function Folder() {
  const { id = "" } = useParams();

  return (
    <>
      <FolderPageTitle id={id} page="folder" />
      <FolderStampGrid id={id} />
    </>
  );
}
