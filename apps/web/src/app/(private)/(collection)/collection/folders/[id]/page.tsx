import { getFolderTitle } from "@/features/collection/server";
import { PageTitle } from "@/components/page-title/page-title";

export default async function Folder({ params }: PageProps<"/collection/folders/[id]">) {
  const { id } = await params;

  return <PageTitle>{await getFolderTitle(id)}</PageTitle>;
}
