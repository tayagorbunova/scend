import { MAX_FRAME_THICKNESS, MAX_TEXT_BLOCKS } from "@scend/contracts";
import { NEW_FRAME } from "@/features/editor/constants/editor-defaults";
import type { EditorState, StampFrame, StampText } from "@/features/editor/types/editor-state";

export type GridPin = { textId: StampText["id"]; moveTo?: "centre" };

type GridFixture = {
  isGridShown: boolean;
  pin?: GridPin;
  change?: (state: EditorState) => EditorState;
};

const STRESS_TEXTS = [
  "Eau de Parfum Intense Édition Limitée 2026",
  "\nSecond line after an empty first line",
  "🌸🌸🌸 spring",
  "Коко Мадемуазель",
  "شانيل كوكو",
  "ココ・マドモアゼル",
  "Chanel",
  "W",
  "1 000 000 000 000 ml",
];

function withFrame(state: EditorState, frame: Pick<StampFrame, "kind"> & Partial<StampFrame>): EditorState {
  const topPhoto = Math.max(0, ...state.photos.map((photo) => photo.placement.zIndex));

  return { ...state, frame: { ...NEW_FRAME, zIndex: topPhoto + 0.5, ...frame } };
}

function stressStamp(state: EditorState): EditorState {
  const added = Array.from({ length: MAX_TEXT_BLOCKS - state.texts.length }, (_, index): StampText => ({
    id: `stress-${index}`,
    text: STRESS_TEXTS[index % STRESS_TEXTS.length]!,
    x: 32,
    y: 110 + index * 24,
    fontSize: 16,
    fill: "#ffffff",
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    zIndex: 10 + index,
  }));
  const framed = withFrame(state, { kind: "caption", thickness: MAX_FRAME_THICKNESS });

  return {
    ...framed,
    backgroundColor: "#9a9a9a",
    texts: [...framed.texts, ...added],
    photos: framed.photos.map((photo) => ({ ...photo, placement: { ...photo.placement, rotation: 20 } })),
  };
}

const FIXTURES: Record<string, GridFixture> = {
  "grid-off": { isGridShown: false },
  "grid-on": { isGridShown: true },
  "light-background": { isGridShown: true, change: (state) => ({ ...state, backgroundColor: "#f4ead5" }) },
  centred: { isGridShown: true, pin: { textId: "fragrance", moveTo: "centre" } },
  "lined-up": { isGridShown: true, pin: { textId: "fragrance" } },
  "caption-frame": {
    isGridShown: true,
    pin: { textId: "fragrance", moveTo: "centre" },
    change: (state) => withFrame(state, { kind: "caption" }),
  },
  "grid-off-lined-up": { isGridShown: false, pin: { textId: "fragrance" } },
  stress: { isGridShown: true, pin: { textId: "fragrance" }, change: stressStamp },
};

export function findGridFixture(stateId: string) {
  const fixture = FIXTURES[stateId];

  if (!fixture) {
    throw new Error(`The editor-grid state "${stateId}" has no fixture in grid-fixtures.ts.`);
  }

  return fixture;
}
