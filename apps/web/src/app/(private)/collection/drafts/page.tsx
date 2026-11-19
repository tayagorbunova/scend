import { redirect } from "next/navigation";
import { DraftStampGrid, getDrafts } from "@/features/collection/server";
import { hrefWithPanel, readPanel } from "@/lib/panel/panel";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { PageTitle } from "@/components/page-title/page-title";

export default async function Drafts({ searchParams }: PageProps<"/collection/drafts">) {
  const [{ total }, { panel }] = await Promise.all([getDrafts(), searchParams]);

  if (total === 0) {
    redirect(hrefWithPanel(COLLECTION_ROUTE, readPanel(typeof panel === "string" ? panel : null)));
  }

  return (
    <>
      <PageTitle>Drafts</PageTitle>
      <DraftStampGrid />
    </>
  );
}
