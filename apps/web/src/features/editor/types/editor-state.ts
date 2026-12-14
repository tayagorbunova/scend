import type { PhotoWarning, StampDesign, UploadedPhoto } from "@scend/contracts";
import type { PhotoSize } from "./photo-size";

export type StampText = StampDesign["texts"][number];

export type StampBorder = NonNullable<StampDesign["border"]>;

type PhotoPlacement = StampDesign["photoPlacements"][number];

export type EditorPhoto = Pick<UploadedPhoto, "id" | "url"> & {
  warning: PhotoWarning | null;
  naturalSize: PhotoSize | null;
  placement: PhotoPlacement;
};

export type EditorTarget =
  { kind: "photo"; id: EditorPhoto["id"] } | { kind: "text"; id: StampText["id"] };

export type LayerTarget = EditorTarget | { kind: "border" };

export type StampLayer =
  | { kind: "photo"; photo: EditorPhoto }
  | { kind: "text"; text: StampText }
  | { kind: "border"; border: StampBorder };

type Interaction =
  | { kind: "none" }
  | { kind: "photo"; id: EditorPhoto["id"] }
  | { kind: "text"; id: StampText["id"]; isEditing: boolean };

export type EditorState = Pick<StampDesign, "backgroundColor" | "noise" | "border" | "texts"> & {
  photos: EditorPhoto[];
  interaction: Interaction;
};
