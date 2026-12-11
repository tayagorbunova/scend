import { MAX_TEXT_BLOCKS, type Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_PLACEMENT, NEW_TEXT } from "../constants/editor-defaults";
import { createEditorState, getArtworkFields } from "../helpers/editor-artwork";
import { createEditorStore, type EditorStoreApi } from "./editor-store";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PHOTO_ID = "22222222-2222-4222-8222-222222222222";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40 };

type StampPhoto = "with photo" | "without photo";

function createStamp(photo: StampPhoto): Pick<Stamp, "design" | "photos"> {
  const hasPhoto = photo === "with photo";

  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      border: null,
      photoPlacements: hasPhoto ? [PLACEMENT] : [],
      texts: [TEXT],
    },
    photos: hasPhoto ? [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }] : [],
  };
}

function createStore(photo: StampPhoto) {
  return createEditorStore(createEditorState(createStamp(photo)));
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
    actions.select({ kind: "photo" });
    actions.clearSelection();

    expect(store.getState()).toBe(editing);
  });

  it("ignores a selection of something that isn't on the stamp", () => {
    const store = createStore("without photo");
    const { actions } = store.getState();
    const before = store.getState();

    actions.select({ kind: "photo" });
    actions.select({ kind: "text", id: "missing" });

    expect(store.getState()).toBe(before);
  });
});

describe("texts", () => {
  it("adds a new text and selects it", () => {
    const store = createStore("without photo");

    store.getState().actions.addText("new");

    expect(store.getState().texts.at(-1)).toEqual({ ...NEW_TEXT, id: "new" });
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

    expect(store.getState().photo?.placement).toMatchObject({ scaleX: 4, scaleY: 4 });
  });

  it("ignores a measurement of a photo that was replaced in the meantime", () => {
    const store = createStore("with photo");

    store.getState().actions.measurePhoto(OTHER_PHOTO_ID, { width: 300, height: 1200 });

    expect(store.getState().photo?.naturalSize).toBeNull();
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

    store.getState().actions.placePhoto(uploaded);

    expect(store.getState().photo).toEqual({
      id: OTHER_PHOTO_ID,
      url: uploaded.url,
      warning: "uncertain",
      naturalSize: { width: 200, height: 400 },
      placement: DEFAULT_PHOTO_PLACEMENT,
    });
    expect(store.getState().interaction).toEqual({ kind: "photo" });
  });

  it("keeps the edited text when an upload finishes, so the open editor doesn't lose its draft", () => {
    const store = createStore("without photo");

    store.getState().actions.startEditing(TEXT.id);
    store.getState().actions.placePhoto(uploaded);

    expect(store.getState().photo).toMatchObject({ id: OTHER_PHOTO_ID });
    expect(store.getState().interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: true });
  });

  it("keeps the old photo's position, size and rotation for a replacement", () => {
    const store = createStore("with photo");

    store.getState().actions.placePhoto(uploaded);

    expect(store.getState().photo).toMatchObject({ id: OTHER_PHOTO_ID, placement: PLACEMENT });
  });

  it("removes the photo and clears its selection", () => {
    const store = createStore("with photo");

    store.getState().actions.removePhoto();

    expect(store.getState().photo).toBeNull();
    expect(store.getState().interaction).toEqual({ kind: "none" });
    expect(getArtworkFields(store.getState())).toMatchObject({
      photoImageIds: [],
      design: { photoPlacements: [] },
    });
  });
});
