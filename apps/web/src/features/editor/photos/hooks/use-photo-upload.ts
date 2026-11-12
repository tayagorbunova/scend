import type { UploadedPhoto } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { uploadPhoto } from "../helpers/upload-photo";

export function usePhotoUpload(onUploaded?: (photo: UploadedPhoto) => void) {
  const [removeBackground, setRemoveBackground] = useState(true);
  const mutation = useMutation({ mutationFn: uploadPhoto, onSuccess: onUploaded });

  return { ...mutation, removeBackground, setRemoveBackground };
}

export type PhotoUpload = ReturnType<typeof usePhotoUpload>;
