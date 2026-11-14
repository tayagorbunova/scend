import type { Folder } from "@scend/contracts";
import { getFolder } from "../../helpers/get-folders";
import { EmptyFolder } from "../empty-folder/empty-folder";
import { OpenFolderHeader } from "../open-folder-header/open-folder-header";
import { StampGrid } from "../stamp-grid/stamp-grid";

type FolderStampGridProps = {
  id: Folder["id"];
};

export async function FolderStampGrid({ id }: FolderStampGridProps) {
  const folder = await getFolder(id);
  let content = <StampGrid stamps={folder.stamps} />;

  if (folder.stamps.length === 0) {
    content = <EmptyFolder id={folder.id} name={folder.name} />;
  }

  return (
    <>
      <OpenFolderHeader id={folder.id} name={folder.name} total={folder.stamps.length} />
      {content}
    </>
  );
}
