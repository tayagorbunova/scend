import { createStore } from "zustand/vanilla";
import { DEFAULT_TEXT_COLOR } from "../constants";
import {
  STAMP_HEIGHT,
  STAMP_WIDTH,
  type StampImage,
  type StampDesign,
  type StampTextBlock,
  type UploadedPhoto,
} from "@scend/contracts";
import type { PhotoUpload, PhotoUrls, Selection } from "../types";

const DEFAULT_TEXT_BLOCK: Omit<StampTextBlock, "id"> = {
  text: "New text",
  x: 50,
  y: 260,
  fontSize: 24,
  fill: DEFAULT_TEXT_COLOR,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

const DEFAULT_PHOTO_PLACEMENT: Omit<StampImage, "imageId"> = {
  x: STAMP_WIDTH / 2,
  y: STAMP_HEIGHT / 2,
  scaleX: 1,
  scaleY: 1,
  rotation: 0,
};

type TextUpdate = Partial<Omit<StampTextBlock, "id">>;

type ImageUpdate = Partial<StampImage> | ((current: StampImage) => Partial<StampImage>);

type StampEditorState = {
  stamp: StampDesign;
  selection: Selection;
  editingTextId: StampTextBlock["id"] | null;
  photoUrls: PhotoUrls;
  photoUpload: PhotoUpload;
};

type StampEditorActions = {
  setSelection: (selection: Selection) => void;
  startEditing: (id: StampTextBlock["id"]) => void;
  stopEditing: () => void;
  addText: () => void;
  updateText: (id: StampTextBlock["id"], changes: TextUpdate) => void;
  deleteText: (id: StampTextBlock["id"]) => void;
  updateImage: (changes: ImageUpdate) => void;
  startPhotoUpload: () => void;
  failPhotoUpload: (message: string) => void;
  placePhoto: (photo: UploadedPhoto) => void;
  removePhoto: () => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setNoise: (noise: number) => void;
};

export type StampEditorStore = StampEditorState & StampEditorActions;

export function createStampEditorStore(initialStamp: StampDesign, initialPhotoUrls: PhotoUrls) {
  return createStore<StampEditorStore>()((set) => ({
    stamp: {
      ...initialStamp,
      image: initialStamp.image ? { ...initialStamp.image } : null,
      texts: initialStamp.texts.map((text) => ({ ...text })),
    },

    selection: initialStamp.image ? { kind: "image" } : null,

    editingTextId: null,

    photoUrls: { ...initialPhotoUrls },

    photoUpload: { status: "idle" },

    setSelection: (selection) => set({ selection }),

    startEditing: (id) => set({ selection: { kind: "text", id }, editingTextId: id }),

    stopEditing: () => set({ editingTextId: null }),

    addText: () => {
      const id = crypto.randomUUID();
      const text: StampTextBlock = {
        ...DEFAULT_TEXT_BLOCK,
        id,
      };

      set((state) => ({
        stamp: { ...state.stamp, texts: [...state.stamp.texts, text] },
        selection: { kind: "text", id },
      }));
    },

    updateText: (id, changes) =>
      set((state) => ({
        stamp: {
          ...state.stamp,
          texts: state.stamp.texts.map((text) => (text.id === id ? { ...text, ...changes } : text)),
        },
      })),

    deleteText: (id) =>
      set((state) => {
        return {
          stamp: {
            ...state.stamp,
            texts: state.stamp.texts.filter((text) => text.id !== id),
          },
          editingTextId: state.editingTextId === id ? null : state.editingTextId,
          selection:
            state.selection?.kind === "text" && state.selection.id === id ? null : state.selection,
        };
      }),

    updateImage: (changes) =>
      set((state) => {
        const image = state.stamp.image;

        if (!image) {
          return state;
        }

        return {
          stamp: {
            ...state.stamp,
            image: { ...image, ...(typeof changes === "function" ? changes(image) : changes) },
          },
        };
      }),

    startPhotoUpload: () => set({ photoUpload: { status: "uploading" } }),

    failPhotoUpload: (message) => set({ photoUpload: { status: "error", message } }),

    placePhoto: (photo) =>
      set((state) => {
        let placement = DEFAULT_PHOTO_PLACEMENT;

        if (state.stamp.image) {
          placement = state.stamp.image;
        }

        return {
          stamp: { ...state.stamp, image: { ...placement, imageId: photo.id } },
          photoUrls: { ...state.photoUrls, [photo.id]: photo.url },
          photoUpload: { status: "idle" },
          selection: { kind: "image" },
        };
      }),

    removePhoto: () =>
      set((state) => ({
        stamp: { ...state.stamp, image: null },
        selection: state.selection?.kind === "image" ? null : state.selection,
      })),

    setBackgroundColor: (backgroundColor) =>
      set((state) => ({ stamp: { ...state.stamp, backgroundColor } })),

    setNoise: (noise) => set((state) => ({ stamp: { ...state.stamp, noise } })),
  }));
}
