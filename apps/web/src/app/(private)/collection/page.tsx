import { SavedStampGrid } from "@/features/collection/server";
import { PageTitle } from "@/components/page-title/page-title";

export default function Collection() {
  return (
    <>
      <PageTitle>Your collection</PageTitle>
      <SavedStampGrid />
    </>
  );
}
