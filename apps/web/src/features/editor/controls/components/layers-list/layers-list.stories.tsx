import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, waitFor } from "storybook/test";
import { IconButton } from "@/ui/icon-button";
import { LayersIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import {
  DEFAULT_EDGE_SIZES,
  DEFAULT_PHOTO_PLACEMENT,
  NEW_TEXT,
} from "../../../constants/editor-defaults";
import { EditorProvider } from "../../../state/editor-provider";
import type { EditorState } from "../../../types/editor-state";
import { LayersList } from "./layers-list";

type LayersStoryArgs = {
  state: EditorState;
};

const BOTTLE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 40"><rect x="7" width="6" height="8" fill="#3b3b3b"/><rect x="2" y="8" width="16" height="32" rx="3" fill="#c9a54a"/></svg>`,
)}`;

const STAMP: EditorState = {
  backgroundColor: "#e0458b",
  noise: 0.25,
  edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES },
  frame: { kind: "even", thickness: 20, captionRatio: 7.5, color: "#ffffff", zIndex: 1 },
  texts: [
    { ...NEW_TEXT, id: "brand", text: "Chanel", zIndex: 2 },
    { ...NEW_TEXT, id: "name", text: "Coco\nMademoiselle", zIndex: 3 },
    { ...NEW_TEXT, id: "date", text: "  ", zIndex: 4 },
  ],
  photos: [
    {
      id: "0f1d2c3b-4a59-4687-8b3c-000000000001",
      url: BOTTLE,
      warning: null,
      naturalSize: null,
      placement: { ...DEFAULT_PHOTO_PLACEMENT, zIndex: 0 },
    },
  ],
  interaction: { kind: "text", id: "brand", isEditing: false },
};

const EMPTY: EditorState = {
  ...STAMP,
  frame: null,
  texts: [],
  photos: [],
  interaction: { kind: "none" },
};

const meta = {
  parameters: { controls: { disable: true } },
  args: { state: STAMP },
  render: ({ state }) => (
    <EditorProvider createInitialState={() => state}>
      <PopoverTrigger
        title="Layers"
        isFullBleed
        trigger={
          <IconButton variant="ghost" label="Layers">
            <LayersIcon />
          </IconButton>
        }
      >
        <LayersList />
      </PopoverTrigger>
    </EditorProvider>
  ),
} satisfies Meta<LayersStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Layers" }));
};

export const Playground: Story = {};

export const Default: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);

    const names = screen.getAllByRole("option").map((option) => option.textContent);

    await expect(names).toEqual([
      "Empty text 3",
      "Coco Mademoiselle",
      "Chanel",
      "Even frame",
      "Image 1",
    ]);
  },
};

export const Empty: Story = {
  tags: TEST_ONLY,
  args: { state: EMPTY },
  play: async (context) => {
    await openPanel(context);

    await expect(await screen.findByText("No layers on this stamp yet.")).toBeVisible();
  },
};

export const FrameNotSelectable: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);

    await context.userEvent.click(screen.getByRole("option", { name: "Even frame" }));

    await expect(screen.getByRole("option", { name: "Even frame" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    await expect(screen.getByRole("option", { name: "Chanel" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  },
};

export const KeyboardMove: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);
    await waitFor(() => expect(screen.getByRole("option", { name: "Chanel" })).toHaveFocus());

    await context.userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "Insert between Chanel and Even frame" }),
      ).toHaveFocus(),
    );
    await context.userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "Insert between Even frame and Image 1" }),
      ).toHaveFocus(),
    );
    await context.userEvent.keyboard("{Enter}");

    await waitFor(() =>
      expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
        "Empty text 3",
        "Coco Mademoiselle",
        "Even frame",
        "Chanel",
        "Image 1",
      ]),
    );
  },
};
