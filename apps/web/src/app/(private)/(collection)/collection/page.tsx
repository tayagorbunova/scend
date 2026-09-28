import { requireSession } from "@/lib/require-session";
import { AddStampLink } from "./_components";

export default async function CollectionPage() {
  await requireSession();

  return <AddStampLink />;
}
