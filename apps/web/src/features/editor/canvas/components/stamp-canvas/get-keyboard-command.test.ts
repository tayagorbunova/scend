import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../../../constants/editor-defaults";
import { createEditorState } from "../../../helpers/editor-artwork";
import { getSelectedTarget } from "../../../state/editor-selectors";
import type { EditorState } from "../../../types/editor-state";
import { createEditorStore, type EditorStoreApi } from "../../../state/editor-store";
import { getKeyboardCommand, type KeyPress } from "./get-keyboard-command";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";

function createStore(interaction: EditorState["interaction"], { measured = true } = {}) {
  const stamp: Pick<Stamp, "design" | "photos"> = {
    design: {
      backgroundColor: "#e0458b",
      noise: 0,
      edge: { kind: "perforated", size: 10 },
      frame: null,
      photoPlacements: [{ x: 210, y: 300, rotation: 0, scaleX: 1, scaleY: 1, zIndex: 0 }],
      texts: [
        { ...NEW_TEXT, id: "brand", zIndex: 1 },
        { ...NEW_TEXT, id: "name", zIndex: 2 },
      ],
    },
    photos: [{ id: PHOTO_ID, url: "https://storage.test/photo.webp" }],
  };
  const state = createEditorState(stamp);

  return createEditorStore({
    ...state,
    interaction,
    photos: state.photos.map((photo) => ({
      ...photo,
      naturalSize: measured ? { width: 300, height: 600 } : null,
    })),
  });
}

function pressKey(store: EditorStoreApi, key: string, options: Partial<KeyPress> = {}) {
  const press = {
    key,
    code: "",
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...options,
  };
  const command = getKeyboardCommand(press, store.getState());

  command?.(store.getState().actions);

  return command !== null;
}

const PHOTO_SELECTED = { kind: "photo", id: PHOTO_ID } as const;
const BRAND_SELECTED = { kind: "text", id: "brand", isEditing: false } as const;
const NAME_SELECTED = { kind: "text", id: "name", isEditing: false } as const;

describe("getKeyboardCommand", () => {
  it.each([
    {
      case: "Tab from nothing selects the photo",
      from: { kind: "none" } as const,
      shift: false,
      target: { kind: "photo", id: PHOTO_ID },
    },
    {
      case: "Tab from the photo selects the first text",
      from: PHOTO_SELECTED,
      shift: false,
      target: { kind: "text", id: "brand" },
    },
    {
      case: "Shift+Tab from nothing selects the last text",
      from: { kind: "none" } as const,
      shift: true,
      target: { kind: "text", id: "name" },
    },
    {
      case: "Shift+Tab from the first text selects the photo",
      from: BRAND_SELECTED,
      shift: true,
      target: { kind: "photo", id: PHOTO_ID },
    },
  ])("$case", ({ from, shift, target }) => {
    const store = createStore(from);

    pressKey(store, "Tab", { shiftKey: shift });

    expect(getSelectedTarget(store.getState())).toEqual(target);
  });

  it.each([
    { case: "Tab at the last text", from: NAME_SELECTED, shift: false },
    { case: "Shift+Tab at the photo", from: PHOTO_SELECTED, shift: true },
  ])("lets focus leave the canvas on $case", ({ from, shift }) => {
    expect(pressKey(createStore(from), "Tab", { shiftKey: shift })).toBe(false);
  });

  it("skips a photo that hasn't loaded yet when tabbing", () => {
    const store = createStore({ kind: "none" }, { measured: false });

    pressKey(store, "Tab");

    expect(getSelectedTarget(store.getState())).toEqual({ kind: "text", id: "brand" });
  });

  it.each([
    { key: "ArrowLeft", placement: { x: 209, y: 300 } },
    { key: "ArrowDown", placement: { x: 210, y: 301 } },
    { key: "+", placement: { scaleX: 1.05 } },
    { key: "=", placement: { scaleX: 1.05 } },
    { key: "-", placement: { scaleX: 1 / 1.05 } },
  ])("moves or resizes the selection with $key", ({ key, placement }) => {
    const store = createStore(PHOTO_SELECTED);

    pressKey(store, key);

    expect(store.getState().photos[0]?.placement).toMatchObject(placement);
  });

  it("clears the selection with Escape", () => {
    const store = createStore(PHOTO_SELECTED);

    pressKey(store, "Escape");

    expect(store.getState().interaction).toEqual({ kind: "none" });
  });

  it("rotates with the bracket keys by their position, whatever the keyboard layout", () => {
    const store = createStore(PHOTO_SELECTED);

    pressKey(store, "ü", { code: "BracketLeft" });

    expect(store.getState().photos[0]?.placement).toMatchObject({ rotation: -5 });

    pressKey(store, "+", { code: "BracketRight" });

    expect(store.getState().photos[0]?.placement).toMatchObject({ rotation: 0, scaleX: 1 });
  });

  it("edits the selected text with Enter and removes it with Delete or Backspace", () => {
    const editing = createStore(BRAND_SELECTED);

    pressKey(editing, "Enter");

    expect(editing.getState().interaction).toEqual({ kind: "text", id: "brand", isEditing: true });

    for (const key of ["Delete", "Backspace"]) {
      const store = createStore(BRAND_SELECTED);

      pressKey(store, key);

      expect(store.getState().texts.map((text) => text.id)).toEqual(["name"]);
    }
  });

  it("removes the selected image with Delete or Backspace", () => {
    for (const key of ["Delete", "Backspace"]) {
      const store = createStore(PHOTO_SELECTED);

      pressKey(store, key);

      expect(store.getState().photos).toEqual([]);
    }
  });

  it("doesn't edit the photo with Enter", () => {
    const store = createStore(PHOTO_SELECTED);
    const before = store.getState();

    expect(pressKey(store, "Enter")).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it.each([
    { case: "with Ctrl", options: { ctrlKey: true } },
    { case: "with Cmd", options: { metaKey: true } },
    { case: "with Alt", options: { altKey: true } },
  ])("leaves shortcuts $case to the browser", ({ options }) => {
    expect(pressKey(createStore(PHOTO_SELECTED), "ArrowLeft", options)).toBe(false);
  });

  it("ignores the canvas keys while a text is being edited", () => {
    const store = createStore({ kind: "text", id: "brand", isEditing: true });
    const before = store.getState();

    expect(pressKey(store, "ArrowLeft")).toBe(false);
    expect(pressKey(store, "Tab")).toBe(false);
    expect(store.getState()).toBe(before);
  });

  it("ignores moving keys and Escape when nothing is selected", () => {
    const store = createStore({ kind: "none" });
    const before = store.getState();

    expect(pressKey(store, "ArrowLeft")).toBe(false);
    expect(pressKey(store, "Escape")).toBe(false);
    expect(store.getState()).toBe(before);
  });
});
