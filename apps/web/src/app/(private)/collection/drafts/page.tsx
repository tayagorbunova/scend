import { redirect } from "next/navigation";
import { DraftStampGrid, getDrafts } from "@/features/collection/server";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { PageTitle } from "@/components/page-title/page-title";

export default async function Drafts() {
  const { total } = await getDrafts();

  if (total === 0) {
    redirect(COLLECTION_ROUTE);
  }

  return (
    <>
      <PageTitle>Drafts</PageTitle>
      <DraftStampGrid />
    </>
  );
}
