import { notFound } from "next/navigation";
import type { Stamp } from "@scend/contracts";
import { fetchApiFromServer } from "@/lib/fetch-api-from-server";
import { requireSession } from "@/lib/require-session";
import { StampEditorScreen, type PhotoUrls } from "../_components";

export default async function ExistingStampEditorPage({ params }: PageProps<"/editor/[id]">) {
  await requireSession();

  const { id } = await params;
  const response = await fetchApiFromServer(`/stamps/${encodeURIComponent(id)}`);

  if (response.status === 400 || response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error("Could not load your stamp.");
  }

  const stamp = (await response.json()) as Stamp;
  const initialPhotoUrls: PhotoUrls = {};

  if (stamp.design.image && stamp.photoUrl) {
    initialPhotoUrls[stamp.design.image.imageId] = stamp.photoUrl;
  }

  return (
    <StampEditorScreen
      key={stamp.id}
      editedStamp={{ kind: "existing", id: stamp.id, status: stamp.status }}
      fragrance={stamp.fragrance}
      initialDesign={stamp.design}
      initialPhotoUrls={initialPhotoUrls}
    />
  );
}
