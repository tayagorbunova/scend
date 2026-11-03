import type { DiaryPhoto } from "@scend/contracts";

export type DraftPhotoPreview = {
  key: string;
  previewUrl: string;
  width: number;
  height: number;
};

export type DraftPhoto =
  | (DraftPhotoPreview & { status: "uploading"; file: File })
  | (DraftPhotoPreview & { status: "ready"; photo: DiaryPhoto })
  | (DraftPhotoPreview & { status: "failed"; file: File; message: string });

export type Draft = {
  text: string;
  photos: DraftPhoto[];
};
