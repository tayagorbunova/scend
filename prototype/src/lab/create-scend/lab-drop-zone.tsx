import { PHOTO_TYPES, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useEffect, useState } from "react";
import { STAMP_OUTLINE_PATH } from "../../../../apps/web/src/lib/stamp-outline-path";
import { FileDropZone } from "../../../../apps/web/src/ui/file-drop-zone";
import { ImageIcon, PlusIcon } from "../../../../apps/web/src/ui/icons";

const PHOTO_MARGIN = 40;

type LabDropZoneProps = {
  look: string;
  isDragPreview: boolean;
};

export function LabDropZone({ look, isDragPreview }: LabDropZoneProps) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const label = photoUrl ? "Replace photo" : "Upload photo";

  useEffect(() => {
    if (!photoUrl) {
      return;
    }

    return () => URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  function handleSelect(file: File) {
    setPhotoUrl(URL.createObjectURL(file));
  }

  return (
    <FileDropZone label={label} dropLabel="Drop or paste a photo" acceptedFileTypes={PHOTO_TYPES} onSelect={handleSelect}>
      {({ isDropTarget, isHovered }) => (
        <span
          className="dz"
          data-look={look}
          data-hovered={isHovered || undefined}
          data-drop-target={isDropTarget || isDragPreview || undefined}
          data-has-photo={photoUrl !== null || undefined}
        >
          <svg className="dz__shape" viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`} aria-hidden="true">
            <path className="dz__paper" d={STAMP_OUTLINE_PATH} />
            {photoUrl && (
              <image
                key={photoUrl}
                className="dz__photo"
                href={photoUrl}
                x={PHOTO_MARGIN}
                y={PHOTO_MARGIN}
                width={STAMP_WIDTH - 2 * PHOTO_MARGIN}
                height={STAMP_HEIGHT - 2 * PHOTO_MARGIN}
                preserveAspectRatio="xMidYMid meet"
              />
            )}
            <path className="dz__edge" d={STAMP_OUTLINE_PATH} />
          </svg>
          {!photoUrl && (
            <span className="dz__prompt">
              <span className="dz__icon">{look === "outline" ? <PlusIcon /> : <ImageIcon />}</span>
              {look === "outline" ? "Add a photo" : "Upload photo"}
            </span>
          )}
        </span>
      )}
    </FileDropZone>
  );
}
