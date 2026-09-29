import { useStampEditorStore } from "../store";
import { uploadPickedPhoto } from "../upload-picked-photo";

export function usePhotoUpload() {
  const startPhotoUpload = useStampEditorStore((state) => state.startPhotoUpload);
  const failPhotoUpload = useStampEditorStore((state) => state.failPhotoUpload);
  const placePhoto = useStampEditorStore((state) => state.placePhoto);

  async function uploadPhotoFile(file: File) {
    startPhotoUpload();

    const result = await uploadPickedPhoto(file);

    if (result.status === "failed") {
      failPhotoUpload(result.message);
      return;
    }

    placePhoto(result.photo);
  }

  return uploadPhotoFile;
}
