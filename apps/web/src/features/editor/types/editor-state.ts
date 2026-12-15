import type { PhotoWarning, StampDesign, UploadedPhoto } from "@scend/contracts";
import type { PhotoSize } from "./photo-size";

export type StampText = StampDesign["texts"][number];

export type StampEdge = StampDesign["edge"];

export type EdgeChoice = {
  kind: StampEdge["kind"];
  sizes: Record<StampEdge["kind"], StampEdge["size"]>;
};

export type StampFrame = NonNullable<StampDesign["frame"]>;

type PhotoPlacement = StampDesign["photoPlacements"][number];

export type EditorPhoto = Pick<UploadedPhoto, "id" | "url"> & {
  warning: PhotoWarning | null;
  naturalSize: PhotoSize | null;
  placement: PhotoPlacement;
};

export type EditorTarget =
  { kind: "photo"; id: EditorPhoto["id"] } | { kind: "text"; id: StampText["id"] };

export type LayerTarget = EditorTarget | { kind: "frame" };

export type StampLayer =
  | { kind: "photo"; photo: EditorPhoto }
  | { kind: "text"; text: StampText }
  | { kind: "frame"; frame: StampFrame };

type Interaction =
  | { kind: "none" }
  | { kind: "photo"; id: EditorPhoto["id"] }
  | { kind: "text"; id: StampText["id"]; isEditing: boolean };

export type EditorDesign = Pick<StampDesign, "backgroundColor" | "noise" | "frame" | "texts"> & {
  edge: EdgeChoice;
  photos: EditorPhoto[];
};

export type EditorState = EditorDesign & {
  interaction: Interaction;
};
