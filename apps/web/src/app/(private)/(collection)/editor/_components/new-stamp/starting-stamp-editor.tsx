import { useEffect, useState } from "react";
import type { Fragrance, StampDesign, UploadedPhoto } from "@scend/contracts";
import StampEditorScreen from "../stamp-editor-screen/stamp-editor-screen";
import type { PhotoUrls } from "../stamp-editor/types";
import { buildStartingStamp } from "./build-starting-stamp";

type StartingStampEditorProps = {
  fragrance: Fragrance;
  cutout: UploadedPhoto | null;
};

function getInitialPhotoUrls(cutout: UploadedPhoto | null): PhotoUrls {
  if (!cutout) {
    return {};
  }

  return { [cutout.id]: cutout.url };
}

export default function StartingStampEditor({ fragrance, cutout }: StartingStampEditorProps) {
  const [initialDesign, setInitialDesign] = useState<StampDesign | null>(null);

  useEffect(() => {
    let isCurrent = true;

    void buildStartingStamp(fragrance, cutout, new Date()).then((design) => {
      if (isCurrent) {
        setInitialDesign(design);
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [fragrance, cutout]);

  if (!initialDesign) {
    return null;
  }

  return (
    <StampEditorScreen
      editedStamp={{ kind: "new", fragranceId: fragrance.id }}
      fragrance={fragrance}
      initialDesign={initialDesign}
      initialPhotoUrls={getInitialPhotoUrls(cutout)}
      focusHeadingOnMount
    />
  );
}
