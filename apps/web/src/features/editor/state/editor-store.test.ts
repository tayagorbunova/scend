import { MAX_PHOTOS, MAX_TEXT_BLOCKS, type Stamp } from "@scend/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PHOTO_PLACEMENT, NEW_TEXT } from "../constants/editor-defaults";
import { isSameArtwork } from "../helpers/is-same-artwork";
import { createEditorState, getArtworkFields, getOpenedArtwork } from "../helpers/editor-artwork";
import { getLayerStack } from "../helpers/layer-stack";
import { createEditorStore, type EditorStoreApi } from "./editor-store";
import { selectRedoStep, selectUndoStep } from "./editor-selectors";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PHOTO_ID = "22222222-2222-4222-8222-222222222222";
const THIRD_PHOTO_ID = "33333333-3333-4333-8333-333333333333";
const FOURTH_PHOTO_ID = "44444444-4444-4444-8444-444444444444";
const FIFTH_PHOTO_ID = "55555555-5555-4555-8555-555555555555";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5, zIndex: 0 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40, zIndex: 1 };

type StampPhoto = "with photo" | "without photo";

function createStamp(photo: StampPhoto): Pick<Stamp, "design" | "photos"> {
  const hasPhoto = photo === "with photo";

  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      edge: { kind: "perforated", size: 10 },
      frame: null,
      photoPlacements: hasPhoto ? [PLACEMENT] : [],
      texts: [TEXT],
    },
    photos: hasPhoto ? [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }] : [],
  };
}

function createStore(photo: StampPhoto) {
  return createEditorStore(createEditorState(createStamp(photo)));
}

function getStackOrder(store: EditorStoreApi) {
  return getLayerStack(store.getState()).map((layer) => {
    if (layer.kind === "photo") {
      return layer.photo.id;
    }

    if (layer.kind === "text") {
      return layer.text.id;
    }

    return "frame";
  });
}

function selectText(store: EditorStoreApi) {
  store.getState().actions.select({ kind: "text", id: TEXT.id });
}

describe("selection and editing", () => {
  it("starts editing a text by selecting it, and stops without losing the selection", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.startEditing(TEXT.id);

    expect(store.getState().interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: true });

    actions.finishEditing({ result: "cancel" });

    expect(store.getState().interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: false });
  });

  it("saves the edited text when an edit finishes with a save", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.startEditing(TEXT.id);
    actions.finishEditing({ result: "save", text: "Santal 33" });

    expect(store.getState().texts[0]?.text).toBe("Santal 33");
  });

  it("keeps a cancelled edit cancelled when the editor's blur saves after it", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.startEditing(TEXT.id);
    actions.finishEditing({ result: "cancel" });
    actions.finishEditing({ result: "save", text: "Santal 33" });

    expect(store.getState().texts[0]?.text).toBe("Le Labo");
  });

  it("keeps the edited text selected when the canvas is pressed, so the editor's blur can save it", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.startEditing(TEXT.id);
    const editing = store.getState();
    actions.select({ kind: "photo", id: PHOTO_ID });
    actions.clearSelection();

    expect(store.getState()).toBe(editing);
  });

  it("ignores a selection of something that isn't on the stamp", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();
    const before = store.getState();

    actions.select({ kind: "photo", id: PHOTO_ID });
    actions.select({ kind: "text", id: "missing" });

    expect(store.getState()).toBe(before);
  });
});

describe("texts", () => {
  it("adds a new text and selects it", () => {
    const store = createStore("without photo");

    store.getState().actions.addText("new");

    expect(store.getState().texts.at(-1)).toEqual({ ...NEW_TEXT, id: "new", zIndex: 2 });
    expect(store.getState().interaction).toEqual({ kind: "text", id: "new", isEditing: false });
  });

  it(`refuses a text beyond ${MAX_TEXT_BLOCKS}, whatever the button shows`, () => {
    const store = createStore("without photo");

    for (let index = 0; index < MAX_TEXT_BLOCKS + 1; index += 1) {
      store.getState().actions.addText(`text-${index}`);
    }

    expect(store.getState().texts).toHaveLength(MAX_TEXT_BLOCKS);
  });

  it("deletes a text and clears its selection", () => {
    const store = createStore("without photo");

    selectText(store);
    store.getState().actions.deleteText(TEXT.id);

    expect(store.getState().texts).toEqual([]);
    expect(store.getState().interaction).toEqual({ kind: "none" });
  });

  it("changes a text's colour", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();

    actions.setTextColor(TEXT.id, "#000000");

    expect(store.getState().texts[0]?.fill).toBe("#000000");
  });
});

describe("moving, rotating and scaling the selection", () => {
  it("moves and rotates the selected text", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();

    selectText(store);
    actions.moveSelection(5, -5);
    actions.rotateSelection(5);

    expect(store.getState().texts[0]).toMatchObject({ x: TEXT.x + 5, y: TEXT.y - 5, rotation: 5 });
  });

  it("keeps a text's scale between 0.25 and a 200 px rendered size", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();

    selectText(store);
    actions.scaleSelection(100);

    expect(store.getState().texts[0]).toMatchObject({ scaleX: 5, scaleY: 5 });

    actions.scaleSelection(0.001);

    expect(store.getState().texts[0]).toMatchObject({ scaleX: 0.25, scaleY: 0.25 });
  });

  it("keeps a text within its size limits when asked for a size beyond them", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();

    actions.setTextSize(TEXT.id, 60);

    expect(store.getState().texts[0]).toMatchObject({ scaleX: 1.5, scaleY: 1.5 });

    actions.setTextSize(TEXT.id, 1000);

    expect(store.getState().texts[0]).toMatchObject({ scaleX: 5, scaleY: 5 });

    actions.setTextSize(TEXT.id, 1);

    expect(store.getState().texts[0]).toMatchObject({ scaleX: 0.25, scaleY: 0.25 });
  });

  it("doesn't scale the photo until its size is known", () => {
    const store = createStore("with photo");
    const before = store.getState();

    store.getState().actions.scaleSelection(2);

    expect(store.getState()).toBe(before);
  });

  it("clamps the photo's scale once it has been measured", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.measurePhoto(PHOTO_ID, { width: 300, height: 1200 });
    actions.scaleSelection(10);

    expect(store.getState().photos[0]?.placement).toMatchObject({ scaleX: 4, scaleY: 4 });
  });

  it("ignores a measurement of a photo that was removed in the meantime", () => {
    const store = createStore("with photo");

    store.getState().actions.measurePhoto(OTHER_PHOTO_ID, { width: 300, height: 1200 });

    expect(store.getState().photos[0]?.naturalSize).toBeNull();
  });

  it("places an element where the pointer left it, with its scale clamped", () => {
    const store = createStore("without photo");

    store
      .getState()
      .actions.placeElement(
        { kind: "text", id: TEXT.id },
        { x: 10, y: 20, rotation: 30, scale: 0.1 },
      );

    expect(store.getState().texts[0]).toMatchObject({ x: 10, y: 20, rotation: 30, scaleX: 0.25 });
  });
});

describe("photos", () => {
  const uploaded = {
    id: OTHER_PHOTO_ID,
    url: "https://storage.test/other.webp",
    width: 200,
    height: 400,
    warning: "uncertain" as const,
  };

  it("centres a first photo and selects it", () => {
    const store = createStore("without photo");

    store.getState().actions.addPhoto(uploaded);

    expect(store.getState().photos).toEqual([
      {
        id: OTHER_PHOTO_ID,
        url: uploaded.url,
        warning: "uncertain",
        naturalSize: { width: 200, height: 400 },
        placement: { ...DEFAULT_PHOTO_PLACEMENT, zIndex: 0 },
      },
    ]);
    expect(store.getState().interaction).toEqual({ kind: "photo", id: OTHER_PHOTO_ID });
  });

  it("keeps the edited text when an upload finishes, so the open editor doesn't lose its draft", () => {
    const store = createStore("without photo");

    store.getState().actions.startEditing(TEXT.id);
    store.getState().actions.addPhoto(uploaded);

    expect(store.getState().photos).toMatchObject([{ id: OTHER_PHOTO_ID }]);
    expect(store.getState().interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: true });
  });

  it("adds each new image on top, smaller and a step further down and right than the one before", () => {
    const store = createStore("with photo");

    store.getState().actions.addPhoto(uploaded);
    store.getState().actions.addPhoto({ ...uploaded, id: THIRD_PHOTO_ID });

    expect(store.getState().photos.map((photo) => photo.id)).toEqual([
      PHOTO_ID,
      OTHER_PHOTO_ID,
      THIRD_PHOTO_ID,
    ]);
    expect(store.getState().photos.map((photo) => photo.placement)).toEqual([
      PLACEMENT,
      { x: 234, y: 324, rotation: 0, scaleX: 0.6, scaleY: 0.6, zIndex: 1 },
      { x: 258, y: 348, rotation: 0, scaleX: 0.6, scaleY: 0.6, zIndex: 2 },
    ]);
    expect(store.getState().interaction).toEqual({ kind: "photo", id: THIRD_PHOTO_ID });
  });

  it("puts an image added after a removal on a free step, not on top of another image", () => {
    const store = createStore("with photo");

    store.getState().actions.addPhoto(uploaded);
    store.getState().actions.addPhoto({ ...uploaded, id: THIRD_PHOTO_ID });
    store.getState().actions.removePhoto(OTHER_PHOTO_ID);
    store.getState().actions.addPhoto({ ...uploaded, id: FOURTH_PHOTO_ID });

    expect(store.getState().photos.map((photo) => photo.placement)).toEqual([
      PLACEMENT,
      { x: 258, y: 348, rotation: 0, scaleX: 0.6, scaleY: 0.6, zIndex: 1 },
      { x: 234, y: 324, rotation: 0, scaleX: 0.6, scaleY: 0.6, zIndex: 2 },
    ]);
  });

  it("counts adding or removing an image as an unsaved change", () => {
    const stamp = createStamp("with photo");
    const added = createEditorStore(createEditorState(stamp));
    const removed = createEditorStore(createEditorState(stamp));

    added.getState().actions.addPhoto(uploaded);
    removed.getState().actions.removePhoto(PHOTO_ID);

    expect(isSameArtwork(getOpenedArtwork(stamp), getArtworkFields(added.getState()))).toBe(false);
    expect(isSameArtwork(getOpenedArtwork(stamp), getArtworkFields(removed.getState()))).toBe(
      false,
    );
  });

  it(`refuses an image beyond ${MAX_PHOTOS}, whatever the panel shows`, () => {
    const store = createStore("with photo");

    for (const id of [OTHER_PHOTO_ID, THIRD_PHOTO_ID, FOURTH_PHOTO_ID, FIFTH_PHOTO_ID]) {
      store.getState().actions.addPhoto({ ...uploaded, id });
    }

    expect(store.getState().photos.map((photo) => photo.id)).toEqual([
      PHOTO_ID,
      OTHER_PHOTO_ID,
      THIRD_PHOTO_ID,
      FOURTH_PHOTO_ID,
    ]);
  });

  it("removes the photo and clears its selection", () => {
    const store = createStore("with photo");

    store.getState().actions.removePhoto(PHOTO_ID);

    expect(store.getState().photos).toEqual([]);
    expect(store.getState().interaction).toEqual({ kind: "none" });
    expect(getArtworkFields(store.getState())).toMatchObject({
      photoImageIds: [],
      design: { photoPlacements: [] },
    });
  });
});

describe("layers", () => {
  const uploaded = {
    id: OTHER_PHOTO_ID,
    url: "https://storage.test/other.webp",
    width: 200,
    height: 400,
    warning: null,
  };

  it("stacks a new text on top of every layer", () => {
    const store = createStore("with photo");

    store.getState().actions.setFrameKind("even");
    store.getState().actions.addText("date");

    expect(getStackOrder(store)).toEqual([PHOTO_ID, "frame", TEXT.id, "date"]);
  });

  it("stacks a new image just above the top image", () => {
    const store = createStore("with photo");

    store
      .getState()
      .actions.moveLayer({ kind: "text", id: TEXT.id }, { kind: "photo", id: PHOTO_ID }, "below");
    store.getState().actions.addText("date");
    store.getState().actions.addPhoto(uploaded);

    expect(getStackOrder(store)).toEqual([TEXT.id, PHOTO_ID, OTHER_PHOTO_ID, "date"]);
  });

  it("stacks a new frame just above the top image", () => {
    const store = createStore("with photo");

    store.getState().actions.addPhoto(uploaded);
    store.getState().actions.setFrameKind("caption");

    expect(getStackOrder(store)).toEqual([PHOTO_ID, OTHER_PHOTO_ID, "frame", TEXT.id]);
  });

  it("moves a layer above or below any other", () => {
    const store = createStore("with photo");

    store.getState().actions.setFrameKind("line");
    store
      .getState()
      .actions.moveLayer({ kind: "photo", id: PHOTO_ID }, { kind: "text", id: TEXT.id }, "above");

    expect(getStackOrder(store)).toEqual(["frame", TEXT.id, PHOTO_ID]);

    store.getState().actions.moveLayer({ kind: "text", id: TEXT.id }, { kind: "frame" }, "below");

    expect(getStackOrder(store)).toEqual([TEXT.id, "frame", PHOTO_ID]);
  });

  it("counts moving a layer as an unsaved change", () => {
    const stamp = createStamp("with photo");
    const store = createEditorStore(createEditorState(stamp));

    store
      .getState()
      .actions.moveLayer({ kind: "text", id: TEXT.id }, { kind: "photo", id: PHOTO_ID }, "below");

    expect(isSameArtwork(getOpenedArtwork(stamp), getArtworkFields(store.getState()))).toBe(false);
  });

  it("doesn't count moving a layer away and back as a change", () => {
    const stamp = createStamp("with photo");
    const opened = { ...stamp, design: { ...stamp.design, texts: [{ ...TEXT, zIndex: 5 }] } };
    const store = createEditorStore(createEditorState(opened));
    const text = { kind: "text", id: TEXT.id } as const;
    const photo = { kind: "photo", id: PHOTO_ID } as const;

    store.getState().actions.moveLayer(text, photo, "below");
    store.getState().actions.moveLayer(text, photo, "above");

    expect(isSameArtwork(getOpenedArtwork(opened), getArtworkFields(store.getState()))).toBe(true);
  });
});

describe("edge", () => {
  it("switching edge type and back keeps each type's size", () => {
    const store = createStore("without photo");

    store.getState().actions.setEdgeSize(14);
    store.getState().actions.setEdgeKind("wavy");
    store.getState().actions.setEdgeSize(4);
    store.getState().actions.setEdgeKind("perforated");

    expect(getArtworkFields(store.getState()).design.edge).toEqual({
      kind: "perforated",
      size: 14,
    });

    store.getState().actions.setEdgeKind("wavy");

    expect(getArtworkFields(store.getState()).design.edge).toEqual({ kind: "wavy", size: 4 });
  });
});

describe("history", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function countUndoSteps(store: EditorStoreApi) {
    let count = 0;

    while (selectUndoStep(store.getState())) {
      store.getState().actions.undo();
      count += 1;
    }

    return count;
  }

  it("undoes and redoes a change to the stamp", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setBackgroundColor("#2f5d50");
    actions.undo();

    expect(store.getState().backgroundColor).toBe("#e0458b");

    actions.redo();

    expect(store.getState().backgroundColor).toBe("#2f5d50");
  });

  it("clears redo when a new change follows an undo", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setBackgroundColor("#2f5d50");
    actions.undo();
    actions.setNoise(0.5);

    expect(selectRedoStep(store.getState())).toBeUndefined();
  });

  it("groups repeats of one change within 800 ms into one step", () => {
    vi.useFakeTimers();
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setNoise(0.3);
    vi.advanceTimersByTime(700);
    actions.setNoise(0.4);
    vi.advanceTimersByTime(700);
    actions.setNoise(0.5);

    expect(countUndoSteps(store)).toBe(1);
    expect(store.getState().noise).toBe(0.25);
  });

  it("keeps repeats more than 800 ms apart as separate steps", () => {
    vi.useFakeTimers();
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setNoise(0.3);
    vi.advanceTimersByTime(801);
    actions.setNoise(0.4);
    actions.undo();

    expect(store.getState().noise).toBe(0.3);
  });

  it("leaves no step when repeats end where they started", () => {
    vi.useFakeTimers();
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setText(TEXT.id, "Le Labo Santal");
    actions.setText(TEXT.id, "Le Labo");

    expect(selectUndoStep(store.getState())).toBeUndefined();
  });

  it("doesn't record a change that leaves the stamp looking the same, such as a layer move that keeps the order", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.addText("new");
    actions.deleteText(TEXT.id);
    actions.moveLayer({ kind: "text", id: "new" }, { kind: "photo", id: PHOTO_ID }, "above");

    expect(selectUndoStep(store.getState())?.name).toBe("delete text");
  });

  it("keeps only the last 100 steps", () => {
    const store = createStore("without photo");
    const text = { kind: "text", id: TEXT.id } as const;

    for (let x = 1; x <= 120; x += 1) {
      store.getState().actions.placeElement(text, { x, y: 0, rotation: 0, scale: 1 });
    }

    expect(countUndoSteps(store)).toBe(100);
    expect(store.getState().texts[0]?.x).toBe(20);
  });

  it("doesn't record selecting or measuring a photo", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    selectText(store);
    actions.clearSelection();
    actions.measurePhoto(PHOTO_ID, { width: 300, height: 1200 });
    actions.startEditing(TEXT.id);
    actions.finishEditing({ result: "cancel" });

    expect(selectUndoStep(store.getState())).toBeUndefined();
  });

  it("selects the item an undo changed and clears a selection whose item is gone", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setTextColor(TEXT.id, "#000000");
    actions.select({ kind: "photo", id: PHOTO_ID });
    actions.undo();

    expect(store.getState().interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: false });

    actions.addText("new");
    actions.undo();

    expect(store.getState().interaction).toEqual({ kind: "none" });
  });

  it("keeps a photo's measured size when undoing a change made before it loaded", () => {
    const store = createStore("with photo");
    const { actions } = store.getState();

    actions.setNoise(0.5);
    actions.measurePhoto(PHOTO_ID, { width: 300, height: 1200 });
    actions.undo();

    expect(store.getState().photos[0]?.naturalSize).toEqual({ width: 300, height: 1200 });
  });
});
