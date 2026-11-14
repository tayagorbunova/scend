import type { Folder } from "@scend/contracts";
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

  const [folder, folders] = await Promise.all([getFolder(target.id), getFolders()]);
  const summary = folders.items.find((item) => item.id === folder.id);

  return {
    kind: "edit",
    folder,
    latestStampIds: summary?.latestStamps.map((stamp) => stamp.id) ?? [],
  };
}

export async function FolderFormPage({ target }: FolderFormPageProps) {
  const [formTarget, drafts, folders, savedStamps] = await Promise.all([
    loadTarget(target),
    getEnvelopeDrafts(),
    getFolders(),
    getSavedStamps(),
  ]);

  return (
    <FolderForm
      target={formTarget}
      savedStamps={savedStamps}
      drafts={drafts}
      folders={folders.items}
    />
  );
}
