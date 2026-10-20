import type { Metadata } from "next";
import { ExistingStampPage } from "@/features/editor";

export const metadata: Metadata = {
  title: "Edit stamp",
};

export default async function Page({ params }: PageProps<"/editor/[id]">) {
  const { id } = await params;

  return <ExistingStampPage id={id} />;
}
