import { FolderNotFound } from "@/features/collection";
import { PageTitle } from "@/components/page-title/page-title";

export default function NotFound() {
  return (
    <>
      <PageTitle>Folder not found</PageTitle>
      <FolderNotFound />
    </>
  );
}
