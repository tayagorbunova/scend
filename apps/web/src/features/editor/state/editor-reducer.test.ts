import { MAX_TEXT_BLOCKS, type Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_PLACEMENT, NEW_TEXT } from "../constants/editor-defaults";
import { editorReducer } from "./editor-reducer";
import { createEditorState, getArtworkFields, type EditorState } from "./editor-state";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_PHOTO_ID = "22222222-2222-4222-8222-222222222222";
const PLACEMENT = { x: 100, y: 200, rotation: 10, scaleX: 1.5, scaleY: 1.5 };
const TEXT = { ...NEW_TEXT, id: "brand", text: "Le Labo", fontSize: 40 };

function createStamp(photo: boolean): Pick<Stamp, "design" | "photo"> {
  return {
    design: {
      backgroundColor: "#e0458b",
      noise: 0.25,
      photoPlacement: photo ? PLACEMENT : null,
      texts: [TEXT],
    },
    photo: photo ? { id: PHOTO_ID, url: "https://storage.test/photo.webp" } : null,
  };
}

function withSelectedText(state: EditorState): EditorState {
  return editorReducer(state, { type: "select", target: { kind: "text", id: TEXT.id } });
}

describe("createEditorState", () => {
  it("selects the photo of an existing stamp that has one", () => {
    expect(createEditorState(createStamp(true)).interaction).toEqual({ kind: "photo" });
    expect(createEditorState(createStamp(false)).interaction).toEqual({ kind: "none" });
  });

  it("gives back the same design and photo id it was opened with", () => {
    const stamp = createStamp(true);

    expect(getArtworkFields(createEditorState(stamp))).toEqual({
      design: stamp.design,
      photoImageId: PHOTO_ID,
    });
  });
});

describe("selection and editing", () => {
  it("starts editing a text by selecting it, and stops without losing the selection", () => {
    const editing = editorReducer(createEditorState(createStamp(true)), {
      type: "startEditing",
      id: TEXT.id,
    });
    const stopped = editorReducer(editing, { type: "stopEditing" });

    expect(editing.interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: true });
    expect(stopped.interaction).toEqual({ kind: "text", id: TEXT.id, isEditing: false });
  });

  it("keeps the edited text selected when the canvas is pressed, so the editor's blur can save it", () => {
    const editing = editorReducer(createEditorState(createStamp(true)), {
      type: "startEditing",
      id: TEXT.id,
    });

    expect(editorReducer(editing, { type: "select", target: { kind: "photo" } })).toBe(editing);
    expect(editorReducer(editing, { type: "clearSelection" })).toBe(editing);
  });

  it("ignores a selection of something that isn't on the stamp", () => {
    const state = createEditorState(createStamp(false));

    expect(editorReducer(state, { type: "select", target: { kind: "photo" } })).toBe(state);
    expect(editorReducer(state, { type: "select", target: { kind: "text", id: "missing" } })).toBe(
      state,
    );
  });
});

describe("texts", () => {
  it("adds a new text and selects it", () => {
    const state = editorReducer(createEditorState(createStamp(false)), {
      type: "addText",
      id: "new",
    });

    expect(state.texts.at(-1)).toEqual({ ...NEW_TEXT, id: "new" });
    expect(state.interaction).toEqual({ kind: "text", id: "new", isEditing: false });
  });

  it(`refuses a text beyond ${MAX_TEXT_BLOCKS}, whatever the button shows`, () => {
    let state = createEditorState(createStamp(false));

    for (let index = 0; index < MAX_TEXT_BLOCKS + 1; index += 1) {
      state = editorReducer(state, { type: "addText", id: `text-${index}` });
    }

    expect(state.texts).toHaveLength(MAX_TEXT_BLOCKS);
  });

  it("deletes a text and clears its selection", () => {
    const state = editorReducer(withSelectedText(createEditorState(createStamp(false))), {
      type: "deleteText",
      id: TEXT.id,
    });

    expect(state.texts).toEqual([]);
    expect(state.interaction).toEqual({ kind: "none" });
  });

  it("changes a text's content and colour", () => {
    let state = createEditorState(createStamp(false));
    state = editorReducer(state, { type: "changeText", id: TEXT.id, text: "Santal 33" });
    state = editorReducer(state, { type: "setTextColor", id: TEXT.id, color: "#000000" });

    expect(state.texts[0]).toMatchObject({ text: "Santal 33", fill: "#000000" });
  });
});

describe("moving, rotating and scaling the selection", () => {
  it("moves and rotates the selected text", () => {
    let state = withSelectedText(createEditorState(createStamp(false)));
    state = editorReducer(state, { type: "moveSelection", dx: 5, dy: -5 });
    state = editorReducer(state, { type: "rotateSelection", degrees: 5 });

    expect(state.texts[0]).toMatchObject({ x: TEXT.x + 5, y: TEXT.y - 5, rotation: 5 });
  });

  it("keeps a text's scale between 0.25 and a 200 px rendered size", () => {
    let state = withSelectedText(createEditorState(createStamp(false)));
    state = editorReducer(state, { type: "scaleSelection", factor: 100 });

    expect(state.texts[0]).toMatchObject({ scaleX: 5, scaleY: 5 });

    state = editorReducer(state, { type: "scaleSelection", factor: 0.001 });

    expect(state.texts[0]).toMatchObject({ scaleX: 0.25, scaleY: 0.25 });
  });

  it("doesn't scale the photo until its size is known", () => {
    const state = createEditorState(createStamp(true));

    expect(editorReducer(state, { type: "scaleSelection", factor: 2 })).toBe(state);
  });

  it("clamps the photo's scale once it has been measured", () => {
    let state = createEditorState(createStamp(true));
    state = editorReducer(state, {
      type: "measurePhoto",
      id: PHOTO_ID,
      size: { width: 300, height: 1200 },
    });
    state = editorReducer(state, { type: "scaleSelection", factor: 10 });

    expect(state.photo?.placement).toMatchObject({ scaleX: 4, scaleY: 4 });
  });

  it("ignores a measurement of a photo that was replaced in the meantime", () => {
    const state = editorReducer(createEditorState(createStamp(true)), {
      type: "measurePhoto",
      id: OTHER_PHOTO_ID,
      size: { width: 300, height: 1200 },
    });

    expect(state.photo?.naturalSize).toBeNull();
  });

  it("places an element where the pointer left it, with its scale clamped", () => {
    const state = editorReducer(createEditorState(createStamp(false)), {
      type: "placeElement",
      target: { kind: "text", id: TEXT.id },
      transform: { x: 10, y: 20, rotation: 30, scale: 0.1 },
    });

    expect(state.texts[0]).toMatchObject({ x: 10, y: 20, rotation: 30, scaleX: 0.25 });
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
    const state = editorReducer(createEditorState(createStamp(false)), {
      type: "placePhoto",
      photo: uploaded,
    });

    expect(state.photo).toEqual({
      id: OTHER_PHOTO_ID,
      url: uploaded.url,
      warning: "uncertain",
      naturalSize: { width: 200, height: 400 },
      placement: DEFAULT_PHOTO_PLACEMENT,
    });
    expect(state.interaction).toEqual({ kind: "photo" });
  });

  it("keeps the old photo's position, size and rotation for a replacement", () => {
    const state = editorReducer(createEditorState(createStamp(true)), {
      type: "placePhoto",
      photo: uploaded,
    });

    expect(state.photo).toMatchObject({ id: OTHER_PHOTO_ID, placement: PLACEMENT });
  });

  it("removes the photo and clears its selection", () => {
    const state = editorReducer(createEditorState(createStamp(true)), { type: "removePhoto" });

    expect(state.photo).toBeNull();
    expect(state.interaction).toEqual({ kind: "none" });
    expect(getArtworkFields(state)).toMatchObject({
      photoImageId: null,
      design: { photoPlacement: null },
    });
  });
});
