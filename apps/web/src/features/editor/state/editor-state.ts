import type {
  PhotoWarning,
  Stamp,
  StampArtwork,
  StampDesign,
  UploadedPhoto,
} from "@scend/contracts";
import type { PhotoSize } from "../helpers/fit-photo";

export type StampText = StampDesign["texts"][number];

type PhotoPlacement = NonNullable<StampDesign["photoPlacement"]>;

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

export type EditorState = Pick<StampDesign, "backgroundColor" | "noise" | "texts"> & {
  photo: EditorPhoto | null;
  interaction: Interaction;
};

function toEditorPhoto({ design, photo }: Pick<Stamp, "design" | "photo">): EditorPhoto | null {
  if (!photo || !design.photoPlacement) {
    return null;
  }

  return {
    id: photo.id,
    url: photo.url,
    warning: null,
    naturalSize: null,
    placement: design.photoPlacement,
  };
}

export function createEditorState(stamp: Pick<Stamp, "design" | "photo">): EditorState {
  const photo = toEditorPhoto(stamp);

  return {
    backgroundColor: stamp.design.backgroundColor,
    noise: stamp.design.noise,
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
      photoPlacement: state.photo?.placement ?? null,
      texts: state.texts,
    },
    photoImageId: state.photo?.id ?? null,
  };
}

export function selectIsEditingText(state: Pick<EditorState, "interaction">) {
  return state.interaction.kind === "text" && state.interaction.isEditing;
}

export function selectSelectedText(state: Pick<EditorState, "interaction" | "texts">) {
  if (state.interaction.kind !== "text") {
    return undefined;
  }

  const { id } = state.interaction;

  return state.texts.find((text) => text.id === id);
}

export function getSelectedTarget(state: Pick<EditorState, "interaction">): EditorTarget | null {
  if (state.interaction.kind === "none") {
    return null;
  }

  if (state.interaction.kind === "photo") {
    return { kind: "photo" };
  }

  return { kind: "text", id: state.interaction.id };
}
