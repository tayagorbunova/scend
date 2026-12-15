import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { createRef } from "react";
import { expect, waitFor } from "storybook/test";
import { Button } from "@/ui/button";
import { TextField } from "@/ui/text-field";
import { DEFAULT_EDGE_SIZES } from "../../../constants/editor-defaults";
import { EditorProvider, useEditorActions, useEditorStore } from "../../../state/editor-provider";
import type { EditorState } from "../../../types/editor-state";
import { HistoryRail } from "./history-rail";
import { useHistoryCommands } from "../../../hooks/use-history-commands";

const STAMP: EditorState = {
  backgroundColor: "#e0458b",
  noise: 0.25,
  edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES },
  frame: null,
  texts: [],
  photos: [],
  interaction: { kind: "none" },
};

function HistoryHarness() {
  const { handleKeyDown, ...historyRail } = useHistoryCommands(false);
  const edge = useEditorStore((state) => state.edge.kind);
  const { setEdgeKind } = useEditorActions();

  return (
    <div onKeyDown={handleKeyDown}>
      <Button variant="secondary" onPress={() => setEdgeKind(edge === "wavy" ? "plain" : "wavy")}>
        Change edge
      </Button>
      <TextField label="Notes" />
      <HistoryRail {...historyRail} />
    </div>
  );
}

const STATES = [
  { label: "Nothing to undo", canUndo: false, canRedo: false },
  { label: "Can undo", canUndo: true, canRedo: false },
  { label: "Undo and redo", canUndo: true, canRedo: true },
  { label: "Only redo", canUndo: false, canRedo: true },
];

const meta = {
  parameters: { controls: { disable: true } },
  render: () => (
    <EditorProvider createInitialState={() => STAMP}>
      <HistoryHarness />
    </EditorProvider>
  ),
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <HistoryRail
            undoRef={createRef()}
            redoRef={createRef()}
            canUndo={state.canUndo}
            canRedo={state.canRedo}
            announcement=""
            run={() => {}}
          />
        </section>
      ))}
    </div>
  ),
};

export const ChangingTheStampTurnsOnUndo: Story = {
  name: "Changing the stamp turns on Undo",
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeDisabled();

    await userEvent.click(canvas.getByRole("button", { name: "Change edge" }));

    await expect(canvas.getByRole("button", { name: "Undo" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeDisabled();
  },
};

export const ShortcutsUndoAndRedo: Story = {
  name: "Ctrl or Cmd with Z undoes, and with Shift redoes",
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Change edge" }));

    await userEvent.keyboard("{Control>}z{/Control}");

    await expect(canvas.getByRole("button", { name: "Undo" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeEnabled();

    await userEvent.keyboard("{Control>}{Shift>}z{/Shift}{/Control}");

    await expect(canvas.getByRole("button", { name: "Undo" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeDisabled();
  },
};

export const ShortcutsWorkWithNothingFocused: Story = {
  name: "Ctrl or Cmd with Z works with nothing focused",
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Change edge" }));
    canvas.getByRole("button", { name: "Change edge" }).blur();

    await userEvent.keyboard("{Control>}z{/Control}");

    await expect(canvas.getByRole("button", { name: "Undo" })).toBeDisabled();
  },
};

export const RunningOutOfUndoMovesFocusToRedo: Story = {
  name: "Running out of undo moves focus to Redo",
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Change edge" }));
    await userEvent.tab();
    await userEvent.tab();

    await expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    await waitFor(() => expect(canvas.getByRole("button", { name: "Redo" })).toHaveFocus());
    await expect(canvas.getByRole("status")).toHaveTextContent("Undid change edge");
  },
};

export const LeavesZToTextFields: Story = {
  name: "Leaves Ctrl or Cmd with Z to text fields",
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Change edge" }));
    await userEvent.click(canvas.getByRole("textbox", { name: "Notes" }));
    await userEvent.keyboard("Santal{Control>}z{/Control}");

    await expect(canvas.getByRole("button", { name: "Undo" })).toBeEnabled();
  },
};
