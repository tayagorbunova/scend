import type { EditorPhoto, EditorState, StampBorder, StampText } from "@/features/editor/types/editor-state";
import { DEFAULT_PHOTO_PLACEMENT, NEW_BORDER, NEW_TEXT } from "@/features/editor/constants/editor-defaults";
import amberSquare from "../../../sample-photos/amber-square.png?url";
import blueColumn from "../../../sample-photos/blue-column.png?url";
import greenApothecary from "../../../sample-photos/green-apothecary.png?url";
import noirFlask from "../../../sample-photos/noir-flask.png?url";

type Layers = Pick<EditorState, "photos" | "texts" | "border" | "interaction">;

const MISSING_PHOTO_URL = "/sample-photo-that-is-gone.png";

const FRAME: StampBorder = { kind: "frame", ...NEW_BORDER };

const CAPTION: StampBorder = { kind: "caption", ...NEW_BORDER, color: "#1f1a1c" };

function photo(id: string, url: string, x: number, y: number, scale: number): EditorPhoto {
  return {
    id,
    url,
    warning: null,
    naturalSize: null,
    placement: { ...DEFAULT_PHOTO_PLACEMENT, x, y, scaleX: scale, scaleY: scale },
  };
}

function text(id: string, value: string, y: number, fontSize = 20): StampText {
  return { ...NEW_TEXT, id, text: value, x: 32, y, fontSize };
}

function typicalLayers(loaded: EditorState): Layers {
  const [first] = loaded.photos;

  return {
    photos: [first ?? photo("rose", amberSquare, 210, 300, 1), photo("noir", noirFlask, 300, 360, 0.6)],
    texts: loaded.texts,
    border: FRAME,
    interaction: { kind: "photo", id: first?.id ?? "rose" },
  };
}

const MANY_TEXTS = [
  "Chanel",
  "Coco Mademoiselle",
  "Oct 22, 2026",
  "Eau de parfum",
  "Paris",
  "Spring",
  "Rose",
  "Patchouli",
  "Bergamot",
  "Vetiver",
  "Worn to the gallery",
  "A gift from Mira",
  "No. 7",
  "Sillage",
  "Evening",
  "Rainy day",
  "Second bottle",
  "Top notes",
  "Heart notes",
  "Base notes",
];

const STRESS_TEXTS = [
  "Eaudeparfumintenseextraordinairementpersistante",
  "A very long note about the evening I first wore this, by the river, in late October",
  "Two\nlines",
  "✨ Spring 🌸🌸🌸",
  "عطر الورد الدمشقي",
  "香水の記憶と春の雨",
  "",
  "   ",
  "No. 1,234,567,890",
  "I",
];

const LAYER_STATES: Record<string, (loaded: EditorState) => Layers> = {
  default: typicalLayers,

  "nothing-selected": (loaded) => ({ ...typicalLayers(loaded), interaction: { kind: "none" } }),

  "one-layer": (loaded) => ({
    ...typicalLayers(loaded),
    photos: typicalLayers(loaded).photos.slice(0, 1),
    texts: [],
    border: null,
    interaction: { kind: "none" },
  }),

  "many-layers": (loaded) => ({
    photos: [
      ...typicalLayers(loaded).photos,
      photo("green", greenApothecary, 110, 380, 0.5),
      photo("blue", blueColumn, 330, 220, 0.45),
    ],
    texts: MANY_TEXTS.map((value, index) => text(`many-${index}`, value, 40 + index * 26)),
    border: FRAME,
    interaction: { kind: "text", id: "many-12", isEditing: false },
  }),

  empty: () => ({ photos: [], texts: [], border: null, interaction: { kind: "none" } }),

  "image-failed": (loaded) => {
    const layers = typicalLayers(loaded);

    return {
      ...layers,
      photos: [layers.photos[0]!, photo("gone", MISSING_PHOTO_URL, 300, 360, 0.6)],
    };
  },

  stress: (loaded) => ({
    photos: [
      ...typicalLayers(loaded).photos,
      photo("gone", MISSING_PHOTO_URL, 110, 380, 0.5),
      photo("blue", blueColumn, 330, 220, 0.45),
    ],
    texts: STRESS_TEXTS.map((value, index) => text(`stress-${index}`, value, 40 + index * 50)),
    border: CAPTION,
    interaction: { kind: "text", id: "stress-1", isEditing: false },
  }),
};

export function applyLayerState(stateId: string, loaded: EditorState): EditorState {
  const createLayers = LAYER_STATES[stateId];

  return createLayers ? { ...loaded, ...createLayers(loaded) } : loaded;
}
