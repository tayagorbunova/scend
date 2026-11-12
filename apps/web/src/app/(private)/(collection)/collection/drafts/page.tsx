import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getEnvelopeDrafts } from "@/features/collection";
import { COLLECTION_ROUTE } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Drafts",
};

export default async function Drafts() {
  const { total } = await getEnvelopeDrafts();

  if (total === 0) {
    redirect(COLLECTION_ROUTE);
  }

  return null;
}
