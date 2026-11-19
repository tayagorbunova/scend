import { getEditFolderTitle } from "@/features/collection/server";
import { PageTitle } from "@/components/page-title/page-title";

export default async function EditFolder({ params }: PageProps<"/collection/folders/[id]/edit">) {
  const { id } = await params;

  return <PageTitle>{await getEditFolderTitle(id)}</PageTitle>;
}
