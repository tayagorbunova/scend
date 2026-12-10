import type { Folder } from "@scend/contracts";
import { useServerData } from "@/fake-server/use-server-data";
import { getFolder } from "../../helpers/get-folders";
import { EmptyFolder } from "../empty-folder/empty-folder";
import { OpenFolderHeader } from "../open-folder-header/open-folder-header";
import { OrderedStampGrid } from "../ordered-stamp-grid/ordered-stamp-grid";

type FolderStampGridProps = {
  id: Folder["id"];
};

export function FolderStampGrid({ id }: FolderStampGridProps) {
  const folder = useServerData(["folder", id], () => getFolder(id));
  let content = (
    <OrderedStampGrid stamps={folder.stamps} order={{ kind: "folder", id: folder.id }} />
  );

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
