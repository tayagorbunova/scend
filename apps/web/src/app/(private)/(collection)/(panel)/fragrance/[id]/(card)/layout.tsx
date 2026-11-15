import { FragranceCardLayout, getStampMetadata } from "@/features/collection";

export async function generateMetadata({ params }: LayoutProps<"/fragrance/[id]">) {
  const { id } = await params;

  return getStampMetadata(id);
}

export default async function Layout({ params, children }: LayoutProps<"/fragrance/[id]">) {
  const { id } = await params;

  return <FragranceCardLayout id={id}>{children}</FragranceCardLayout>;
}
