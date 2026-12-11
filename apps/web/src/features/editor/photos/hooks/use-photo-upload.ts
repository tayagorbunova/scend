import type { UploadedPhoto } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { uploadPhoto } from "../helpers/upload-photo";

type PhotoUploadOptions = {
  defaultRemoveBackground: boolean;
  onUploaded?: (photo: UploadedPhoto) => void;
};

export function usePhotoUpload({ defaultRemoveBackground, onUploaded }: PhotoUploadOptions) {
  const [removeBackground, setRemoveBackground] = useState(defaultRemoveBackground);
  const mutation = useMutation({ mutationFn: uploadPhoto, onSuccess: onUploaded });

  return { ...mutation, removeBackground, setRemoveBackground };
}

export type PhotoUpload = ReturnType<typeof usePhotoUpload>;
