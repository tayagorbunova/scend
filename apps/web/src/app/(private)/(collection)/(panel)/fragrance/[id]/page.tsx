import { FragranceCardPage, getStampMetadata } from "@/features/collection";

export async function generateMetadata({ params }: PageProps<"/fragrance/[id]">) {
  const { id } = await params;

  return getStampMetadata(id);
}

export default async function Page({ params }: PageProps<"/fragrance/[id]">) {
  const { id } = await params;

  return <FragranceCardPage id={id} />;
}
