"use client";

import type { Stamp } from "@scend/contracts";
import { useStamp } from "../../../_components/stamps";
import StampEditorScreen from "../stamp-editor-screen/stamp-editor-screen";
import { StampNotFound } from "../stamp-not-found";
import { getSavedPhotoUrls } from "./get-saved-photo-urls";

type ExistingStampEditorProps = {
  id: Stamp["id"];
};

export default function ExistingStampEditor({ id }: ExistingStampEditorProps) {
  const stamp = useStamp(id);

  if (!stamp) {
    return <StampNotFound />;
  }

  return (
    <StampEditorScreen
      key={stamp.id}
      editedStamp={{ kind: "existing", id: stamp.id, status: stamp.status }}
      fragrance={stamp.fragrance}
      initialDesign={stamp.design}
      initialPhotoUrls={getSavedPhotoUrls(stamp)}
      placeholderThumbnailUrl={stamp.thumbnailUrl}
    />
  );
}
