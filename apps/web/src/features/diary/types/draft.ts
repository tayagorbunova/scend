import type { DiaryPhoto } from "@scend/contracts";

export type DraftPhotoPreview = {
  key: string;
  previewUrl: string;
  size: Pick<DiaryPhoto, "width" | "height"> | null;
};

export type DraftPhoto =
  | (DraftPhotoPreview & { status: "uploading"; file: File })
  | (DraftPhotoPreview & { status: "ready"; photo: DiaryPhoto })
  | (DraftPhotoPreview & { status: "failed"; file: File })
  | (DraftPhotoPreview & { status: "rejected"; message: string });

export type Draft = {
  text: string;
  photos: DraftPhoto[];
};
