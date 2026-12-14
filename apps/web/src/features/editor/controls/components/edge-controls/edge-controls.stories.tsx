import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import { IconButton } from "@/ui/icon-button";
import { EdgeIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { DEFAULT_EDGE_SIZES } from "../../../constants/editor-defaults";
import { EditorProvider } from "../../../state/editor-provider";
import type { EdgeChoice, EditorState } from "../../../types/editor-state";
import { EdgeControls } from "./edge-controls";

type EdgeStoryArgs = {
  edge: EdgeChoice;
};

function createState(edge: EdgeChoice): EditorState {
  return {
    backgroundColor: "#e0458b",
    noise: 0.25,
    edge,
    frame: null,
    texts: [],
    photos: [],
    interaction: { kind: "none" },
  };
}

const meta = {
  parameters: { controls: { disable: true } },
  args: { edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES } },
  render: ({ edge }) => (
    <EditorProvider createInitialState={() => createState(edge)}>
      <PopoverTrigger
        title="Edge"
        trigger={
          <IconButton variant="ghost" label="Edge">
            <EdgeIcon />
          </IconButton>
        }
      >
        <EdgeControls />
      </PopoverTrigger>
    </EditorProvider>
  ),
} satisfies Meta<EdgeStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Edge" }));
};

export const Playground: Story = {};

export const Perforated: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Notch size" })).toHaveValue("10");
  },
};

export const Plain: Story = {
  tags: TEST_ONLY,
  args: { edge: { kind: "plain", sizes: DEFAULT_EDGE_SIZES } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Corner radius" })).toHaveValue("12");
  },
};

export const Wavy: Story = {
  tags: TEST_ONLY,
  args: { edge: { kind: "wavy", sizes: DEFAULT_EDGE_SIZES } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Wave size" })).toHaveValue("7");
  },
};

export const SquareCorners: Story = {
  tags: TEST_ONLY,
  args: { edge: { kind: "plain", sizes: { ...DEFAULT_EDGE_SIZES, plain: 0 } } },
  play: openPanel,
};

export const LargestWaves: Story = {
  tags: TEST_ONLY,
  args: { edge: { kind: "wavy", sizes: { ...DEFAULT_EDGE_SIZES, wavy: 12 } } },
  play: openPanel,
};
