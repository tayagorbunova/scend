import type { Folder } from "@scend/contracts";
import { PageTitle } from "@/components/page-title/page-title";
import { getFolder } from "../../helpers/get-folders";

type FolderPageTitleProps = {
  id: Folder["id"];
  page: "folder" | "edit";
};

export async function FolderPageTitle({ id, page }: FolderPageTitleProps) {
  const { name } = await getFolder(id);
  let title = name;

  if (page === "edit") {
    title = `Edit ${name}`;
  }

  return <PageTitle>{title}</PageTitle>;
}
