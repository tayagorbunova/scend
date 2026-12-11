import { MAX_PHOTOS, PHOTO_TYPES } from "@scend/contracts";
import { IconFileButton } from "@/ui/icon-file-button";
import { PlusIcon } from "@/ui/icons";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { useEditorStore } from "../../../state/editor-provider";

type AddImageButtonProps = {
  upload: Pick<PhotoUpload, "isPending" | "mutate" | "removeBackground">;
};

export function AddImageButton({ upload }: AddImageButtonProps) {
  const photoCount = useEditorStore((state) => state.photos.length);

  function handleSelect([file]: File[]) {
    if (file) {
      upload.mutate({ file, removeBackground: upload.removeBackground });
    }
  }

  return (
    <IconFileButton
      label="Add image"
      size="sm"
      iconSize="lg"
      acceptedFileTypes={PHOTO_TYPES}
      isDisabled={upload.isPending || photoCount >= MAX_PHOTOS}
      onSelect={handleSelect}
    >
      <PlusIcon />
    </IconFileButton>
  );
}
