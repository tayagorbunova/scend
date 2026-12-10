import { redirect, useSearchParams } from "next/navigation";
import { useServerData } from "@/fake-server/use-server-data";
import { DraftStampGrid, getDrafts } from "@/features/collection/server";
import { hrefWithPanel, readPanel } from "@/lib/panel/panel";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { PageTitle } from "@/components/page-title/page-title";

export default function Drafts() {
  const { total } = useServerData(["drafts"], getDrafts);
  const searchParams = useSearchParams();

  if (total === 0) {
    redirect(hrefWithPanel(COLLECTION_ROUTE, readPanel(searchParams.get("panel"))));
  }

  return (
    <>
      <PageTitle>Drafts</PageTitle>
      <DraftStampGrid />
    </>
  );
}
