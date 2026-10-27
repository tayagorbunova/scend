import type { Stamp } from "@scend/contracts";
import { describe, expect, it } from "vitest";
import { NEW_TEXT } from "../../../constants/editor-defaults";
import { createEditorState, type EditorState } from "../../../state/editor-state";
import { getKeyboardAction, type KeyPress } from "./get-keyboard-action";

const PHOTO_ID = "11111111-1111-4111-8111-111111111111";

function createState(interaction: EditorState["interaction"], { measured = true } = {}) {
  const stamp: Pick<Stamp, "design" | "photo"> = {
    design: {
      backgroundColor: "#e0458b",
      noise: 0,
      photoPlacement: { x: 210, y: 300, rotation: 0, scaleX: 1, scaleY: 1 },
      texts: [
        { ...NEW_TEXT, id: "brand" },
        { ...NEW_TEXT, id: "name" },
      ],
    },
    photo: { id: PHOTO_ID, url: "https://storage.test/photo.webp" },
  };
  const state = createEditorState(stamp);

  return {
    ...state,
    interaction,
    photo: state.photo && {
      ...state.photo,
      naturalSize: measured ? { width: 300, height: 600 } : null,
    },
  };
}

function press(key: string, options: Partial<KeyPress> = {}): KeyPress {
  return {
    key,
    code: "",
    shiftKey: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...options,
  };
}

const PHOTO_SELECTED = { kind: "photo" } as const;
const BRAND_SELECTED = { kind: "text", id: "brand", isEditing: false } as const;
const NAME_SELECTED = { kind: "text", id: "name", isEditing: false } as const;

describe("getKeyboardAction", () => {
  it.each([
    {
      case: "Tab from nothing selects the photo",
      from: { kind: "none" } as const,
      shift: false,
      target: { kind: "photo" },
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
      target: { kind: "photo" },
    },
  ])("$case", ({ from, shift, target }) => {
    expect(getKeyboardAction(press("Tab", { shiftKey: shift }), createState(from))).toEqual({
      type: "select",
      target,
    });
  });

  it.each([
    { case: "Tab at the last text", from: NAME_SELECTED, shift: false },
    { case: "Shift+Tab at the photo", from: PHOTO_SELECTED, shift: true },
  ])("lets focus leave the canvas on $case", ({ from, shift }) => {
    expect(getKeyboardAction(press("Tab", { shiftKey: shift }), createState(from))).toBeNull();
  });

  it("skips a photo that hasn't loaded yet when tabbing", () => {
    expect(
      getKeyboardAction(press("Tab"), createState({ kind: "none" }, { measured: false })),
    ).toEqual({ type: "select", target: { kind: "text", id: "brand" } });
  });

  it.each([
    { key: "ArrowLeft", action: { type: "moveSelection", dx: -5, dy: 0 } },
    { key: "ArrowDown", action: { type: "moveSelection", dx: 0, dy: 5 } },
    { key: "+", action: { type: "scaleSelection", factor: 1.05 } },
    { key: "=", action: { type: "scaleSelection", factor: 1.05 } },
    { key: "-", action: { type: "scaleSelection", factor: 1 / 1.05 } },
    { key: "Escape", action: { type: "clearSelection" } },
  ])("maps $key on the selection", ({ key, action }) => {
    expect(getKeyboardAction(press(key), createState(PHOTO_SELECTED))).toEqual(action);
  });

  it("rotates with the bracket keys by their position, whatever the keyboard layout", () => {
    const state = createState(PHOTO_SELECTED);

    expect(getKeyboardAction(press("ü", { code: "BracketLeft" }), state)).toEqual({
      type: "rotateSelection",
      degrees: -5,
    });
    expect(getKeyboardAction(press("+", { code: "BracketRight" }), state)).toEqual({
      type: "rotateSelection",
      degrees: 5,
    });
  });

  it("edits the selected text with Enter and removes it with Delete or Backspace", () => {
    const state = createState(BRAND_SELECTED);

    expect(getKeyboardAction(press("Enter"), state)).toEqual({ type: "startEditing", id: "brand" });
    expect(getKeyboardAction(press("Delete"), state)).toEqual({ type: "deleteText", id: "brand" });
    expect(getKeyboardAction(press("Backspace"), state)).toEqual({
      type: "deleteText",
      id: "brand",
    });
  });

  it("doesn't remove or edit the photo with text keys", () => {
    const state = createState(PHOTO_SELECTED);

    expect(getKeyboardAction(press("Delete"), state)).toBeNull();
    expect(getKeyboardAction(press("Enter"), state)).toBeNull();
  });

  it.each([
    { case: "with Ctrl", options: { ctrlKey: true } },
    { case: "with Cmd", options: { metaKey: true } },
    { case: "with Alt", options: { altKey: true } },
  ])("leaves shortcuts $case to the browser", ({ options }) => {
    expect(getKeyboardAction(press("ArrowLeft", options), createState(PHOTO_SELECTED))).toBeNull();
  });

  it("ignores the canvas keys while a text is being edited", () => {
    const state = createState({ kind: "text", id: "brand", isEditing: true });

    expect(getKeyboardAction(press("ArrowLeft"), state)).toBeNull();
    expect(getKeyboardAction(press("Tab"), state)).toBeNull();
  });

  it("ignores moving keys and Escape when nothing is selected", () => {
    const state = createState({ kind: "none" });

    expect(getKeyboardAction(press("ArrowLeft"), state)).toBeNull();
    expect(getKeyboardAction(press("Escape"), state)).toBeNull();
  });
});
