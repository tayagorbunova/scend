import { ExistingStampPage } from "@/features/editor";

export default async function Page({ params }: PageProps<"/editor/[id]">) {
  const { id } = await params;

  return <ExistingStampPage id={id} />;
}
