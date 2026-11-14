import type {
  PhotoWarning,
  Stamp,
  StampArtwork,
  StampDesign,
  UploadedPhoto,
} from "@scend/contracts";
import type { PhotoSize } from "../fit-photo";

export type StampText = StampDesign["texts"][number];

type PhotoPlacement = NonNullable<StampDesign["photo"]>;

export type EditorPhoto = Pick<UploadedPhoto, "id" | "url"> & {
  warning: PhotoWarning | null;
  naturalSize: PhotoSize | null;
  placement: PhotoPlacement;
};

export type ElementTransform = {
  x: number;
  y: number;
  rotation: number;
  scale: number;
};

export type EditorTarget = { kind: "photo" } | { kind: "text"; id: StampText["id"] };

type Interaction =
  { kind: "none" } | { kind: "photo" } | { kind: "text"; id: StampText["id"]; isEditing: boolean };

export type StampBorder = NonNullable<StampDesign["border"]>;

export type EditorState = Pick<StampDesign, "backgroundColor" | "noise" | "texts"> & {
  border: StampBorder | null;
  photo: EditorPhoto | null;
  interaction: Interaction;
};

function toEditorPhoto({ design, photo }: Pick<Stamp, "design" | "photo">): EditorPhoto | null {
  if (!photo || !design.photo) {
    return null;
  }

  return {
    id: photo.id,
    url: photo.url,
    warning: null,
    naturalSize: null,
    placement: design.photo,
  };
}

export function createEditorState(stamp: Pick<Stamp, "design" | "photo">): EditorState {
  const photo = toEditorPhoto(stamp);

  return {
    backgroundColor: stamp.design.backgroundColor,
    noise: stamp.design.noise,
    border: stamp.design.border ?? null,
    texts: stamp.design.texts,
    photo,
    interaction: photo ? { kind: "photo" } : { kind: "none" },
  };
}

export type EditorArtwork = Pick<StampArtwork, "design" | "photoImageId">;

export function getArtworkFields(state: EditorState): EditorArtwork {
  return {
    design: {
      backgroundColor: state.backgroundColor,
      noise: state.noise,
      border: state.border,
      photo: state.photo?.placement ?? null,
      texts: state.texts,
    },
    photoImageId: state.photo?.id ?? null,
  };
}

export function getSelectedTarget(state: EditorState): EditorTarget | null {
  if (state.interaction.kind === "none") {
    return null;
  }

  if (state.interaction.kind === "photo") {
    return { kind: "photo" };
  }

  return { kind: "text", id: state.interaction.id };
}
