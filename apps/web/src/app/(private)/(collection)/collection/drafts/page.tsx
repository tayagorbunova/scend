import { redirect } from "next/navigation";
import { getEnvelopeDrafts } from "@/features/collection/server";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { PageTitle } from "@/components/page-title/page-title";

export default async function Drafts() {
  const { total } = await getEnvelopeDrafts();

  if (total === 0) {
    redirect(COLLECTION_ROUTE);
  }

  return <PageTitle>Drafts</PageTitle>;
}
