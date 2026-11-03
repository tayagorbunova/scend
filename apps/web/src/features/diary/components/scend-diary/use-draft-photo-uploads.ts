import { useMutation } from "@tanstack/react-query";
import type { Dispatch, SetStateAction } from "react";
import { uploadDiaryPhoto } from "../../helpers/diary-api";
import type { Draft, DraftPhoto, DraftPhotoPreview } from "../../types/draft";
import { getPhotoUploadMessage } from "./diary-messages";

type UploadingPhoto = Extract<DraftPhoto, { status: "uploading" }>;

// A file the browser can't decode still needs a preview box; the upload then fails with its own message.
const UNREADABLE_SIZE = { width: 1, height: 1 };

async function measurePhoto(file: File) {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };

    bitmap.close();

    return size;
  } catch {
    return UNREADABLE_SIZE;
  }
}

async function toUploadingPhoto(file: File): Promise<UploadingPhoto> {
  return {
    status: "uploading",
    key: crypto.randomUUID(),
    previewUrl: URL.createObjectURL(file),
    ...(await measurePhoto(file)),
    file,
  };
}

function toPreview({ key, previewUrl, width, height }: DraftPhoto): DraftPhotoPreview {
  return { key, previewUrl, width, height };
}

export function useDraftPhotoUploads(setDraft: Dispatch<SetStateAction<Draft>>) {
  const upload = useMutation({ mutationFn: uploadDiaryPhoto });

  function replacePhoto(photo: DraftPhoto) {
    setDraft((draft) => ({
      ...draft,
      photos: draft.photos.map((candidate) => (candidate.key === photo.key ? photo : candidate)),
    }));
  }

  async function uploadOne(photo: UploadingPhoto) {
    try {
      replacePhoto({
        ...toPreview(photo),
        status: "ready",
        photo: await upload.mutateAsync(photo.file),
      });
    } catch (error) {
      replacePhoto({
        ...toPreview(photo),
        status: "failed",
        file: photo.file,
        message: getPhotoUploadMessage(error),
      });
    }
  }

  async function addPhotos(files: File[]) {
    const added = await Promise.all(files.map(toUploadingPhoto));

    setDraft((draft) => ({ ...draft, photos: [...draft.photos, ...added] }));

    for (const photo of added) {
      void uploadOne(photo);
    }
  }

  function retryFailedPhotos(photos: DraftPhoto[]) {
    for (const photo of photos) {
      if (photo.status === "failed") {
        const retried: UploadingPhoto = {
          ...toPreview(photo),
          status: "uploading",
          file: photo.file,
        };

        replacePhoto(retried);
        void uploadOne(retried);
      }
    }
  }

  return { addPhotos, retryFailedPhotos };
}
