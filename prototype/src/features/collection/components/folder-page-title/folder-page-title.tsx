import type { Folder } from "@scend/contracts";
import { useServerData } from "@/fake-server/use-server-data";
import { PageTitle } from "@/components/page-title/page-title";
import { getFolder } from "../../helpers/get-folders";

type FolderPageTitleProps = {
  id: Folder["id"];
  page: "folder" | "edit";
};

export function FolderPageTitle({ id, page }: FolderPageTitleProps) {
  const { name } = useServerData(["folder", id], () => getFolder(id));
  let title = name;

  if (page === "edit") {
    title = `Edit ${name}`;
  }

  return <PageTitle>{title}</PageTitle>;
}
