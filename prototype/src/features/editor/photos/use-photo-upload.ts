import type { UploadedPhoto } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { uploadPhoto } from "./upload-photo";

export function usePhotoUpload(onUploaded?: (photo: UploadedPhoto) => void) {
  return useMutation({ mutationFn: uploadPhoto, onSuccess: onUploaded });
}

export type PhotoUpload = ReturnType<typeof usePhotoUpload>;
