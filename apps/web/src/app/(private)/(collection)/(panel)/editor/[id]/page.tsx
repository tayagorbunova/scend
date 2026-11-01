import { getStampMetadata } from "@/features/collection";
import { ExistingStampPage } from "@/features/editor";

export async function generateMetadata({ params }: PageProps<"/editor/[id]">) {
  const { id } = await params;

  return getStampMetadata(id);
}

export default async function Page({ params }: PageProps<"/editor/[id]">) {
  const { id } = await params;

  return <ExistingStampPage id={id} />;
}
