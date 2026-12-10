import type { Folder } from "@scend/contracts";
import { useServerData } from "@/fake-server/use-server-data";
import { getEnvelopeDrafts } from "../../helpers/get-drafts";
import { getFolder, getFolders } from "../../helpers/get-folders";
import { getSavedStamps } from "../../helpers/get-saved-stamps";
import { FolderForm, type FolderFormTarget } from "../folder-form/folder-form";

type FolderFormPageProps = {
  target: { kind: "new" } | { kind: "edit"; id: Folder["id"] };
};

async function loadTarget(target: FolderFormPageProps["target"]): Promise<FolderFormTarget> {
  if (target.kind === "new") {
    return target;
  }

  return { kind: "edit", folder: await getFolder(target.id) };
}

export function FolderFormPage({ target }: FolderFormPageProps) {
  const formTarget = useServerData(["folder-form", target], () => loadTarget(target));
  const drafts = useServerData(["envelope-drafts"], getEnvelopeDrafts);
  const folders = useServerData(["folders"], getFolders);
  const savedStamps = useServerData(["saved-stamps"], getSavedStamps);

  return (
    <FolderForm
      target={formTarget}
      savedStamps={savedStamps}
      drafts={drafts}
      folders={folders.items}
    />
  );
}
