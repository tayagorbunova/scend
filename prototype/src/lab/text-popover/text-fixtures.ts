import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import type { EditorState, StampText } from "@/features/editor/types/editor-state";

type TextFixture = {
  change: (state: EditorState) => EditorState;
  editingIndex?: number;
  hoveredIndex?: number;
};

const CATALOG_NAMES = [
  "Baccarat Rouge 540",
  "Wood Sage & Sea Salt",
  "Oud Wood",
  "Gypsy Water",
  "Santal 33",
  "Philosykos",
  "Portrait of a Lady",
  "Replica by the Fireplace",
  "Every Storm a Serenade",
  "Fico di Amalfi",
  "Shalimar",
  "Flowerbomb",
  "Black Orchid",
  "Lime Basil & Mandarin",
  "Aventus",
  "Delina",
  "Chergui",
  "Molecule 01",
  "Khamrah",
  "Ithaque",
];

const STRESS_TEXTS = [
  "Eau de Parfum Intense\nÉdition Limitée 2026 — a second line much longer than the popover is wide",
  "W",
  "",
  "   ",
  "Wore it to my sister's wedding in Lisbon on a rainy Tuesday, and three people stopped me to ask what it was, so this note is very long",
  "🌸🌸🌸 spring 🌸",
  "Коко Мадемуазель",
  "شانيل كوكو مدموزيل",
  "ココ・マドモアゼル オードゥ パルファム",
  "1 000 000 000 000 ml",
  "Supercalifragilisticexpialidociousnesswithoutanyspacesatall",
];

function makeTexts(strings: string[]): StampText[] {
  return strings.map((text, index) => ({
    id: `fixture-${index}`,
    text,
    x: 32,
    y: 32 + ((index * 26) % 520),
    fontSize: 20,
    fill: "#ffffff",
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    zIndex: 10 + index,
  }));
}

function selectText(state: EditorState, index: number): EditorState {
  const text = state.texts[index];

  return { ...state, interaction: text ? { kind: "text", id: text.id, isEditing: false } : { kind: "none" } };
}

function withTexts(state: EditorState, strings: string[], selectedIndex: number | null): EditorState {
  const changed = { ...state, texts: makeTexts(strings) };

  return selectedIndex === null ? { ...changed, interaction: { kind: "none" } } : selectText(changed, selectedIndex);
}

function stressStamp(state: EditorState): EditorState {
  const strings = Array.from({ length: MAX_TEXT_BLOCKS }, (_, index) => STRESS_TEXTS[index % STRESS_TEXTS.length]!);
  const changed = withTexts({ ...state, backgroundColor: "#f6f1e7" }, strings, 0);

  changed.texts[0] = { ...changed.texts[0]!, fontSize: 64, scaleX: 2, scaleY: 2 };

  return changed;
}

const FIXTURES: Record<string, TextFixture> = {
  default: { change: (state) => selectText(state, 0) },
  hovered: { change: (state) => selectText(state, 0), hoveredIndex: 1 },
  "nothing-selected": { change: (state) => ({ ...state, interaction: { kind: "none" } }) },
  editing: { change: (state) => selectText(state, 1), editingIndex: 1 },
  "one-text": { change: (state) => selectText({ ...state, texts: state.texts.slice(0, 1) }, 0) },
  empty: { change: (state) => ({ ...state, texts: [], interaction: { kind: "none" } }) },
  many: { change: (state) => withTexts(state, CATALOG_NAMES.slice(0, 12), 4) },
  limit: { change: (state) => withTexts(state, CATALOG_NAMES, 19) },
  stress: { change: stressStamp, editingIndex: 0 },
};

export function findTextFixture(stateId: string) {
  const fixture = FIXTURES[stateId];

  if (!fixture) {
    throw new Error(`The text-popover state "${stateId}" has no fixture in text-fixtures.ts.`);
  }

  return fixture;
}
