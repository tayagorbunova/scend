import { FolderFormPage } from "@/features/collection/server";
import { PageTitle } from "@/components/page-title/page-title";

export default function NewFolder() {
  return (
    <>
      <PageTitle>New folder</PageTitle>
      <FolderFormPage target={{ kind: "new" }} />
    </>
  );
}
