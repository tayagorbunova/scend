import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import { IconButton } from "@/ui/icon-button";
import { FrameIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { EditorProvider } from "../../../state/editor-provider";
import { DEFAULT_EDGE_SIZES } from "../../../constants/editor-defaults";
import type { EditorState, StampFrame } from "../../../types/editor-state";
import { FrameControls } from "./frame-controls";

type FrameStoryArgs = {
  frame: StampFrame | null;
};

const FRAME: StampFrame = {
  kind: "even",
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
  zIndex: 0,
};

function createState(frame: StampFrame | null): EditorState {
  return {
    backgroundColor: "#e0458b",
    noise: 0.25,
    edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES },
    frame,
    texts: [],
    photos: [],
    interaction: { kind: "none" },
  };
}

const meta = {
  parameters: { controls: { disable: true } },
  args: { frame: FRAME },
  render: ({ frame }) => (
    <EditorProvider createInitialState={() => createState(frame)}>
      <PopoverTrigger
        trigger={
          <IconButton variant="ghost" label="Frame">
            <FrameIcon />
          </IconButton>
        }
      >
        <FrameControls />
      </PopoverTrigger>
    </EditorProvider>
  ),
} satisfies Meta<FrameStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Frame" }));
};

export const Playground: Story = {};

export const NoFrame: Story = {
  tags: TEST_ONLY,
  args: { frame: null },
  play: openPanel,
};

export const Even: Story = {
  tags: TEST_ONLY,
  play: openPanel,
};

export const Caption: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, kind: "caption" } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Caption height" })).toHaveValue("150");
  },
};

export const Line: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, kind: "line" } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Inset" })).toBeInTheDocument();
  },
};

export const Thinnest: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, thickness: 2 } },
  play: openPanel,
};

export const Thickest: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, thickness: 48 } },
  play: openPanel,
};

export const CustomColor: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, color: "#a7d3e8" } },
  play: openPanel,
};

export const ColorPage: Story = {
  tags: TEST_ONLY,
  args: { frame: { ...FRAME, color: "#a7d3e8" } },
  play: async (context) => {
    await openPanel(context);
    await context.userEvent.click(screen.getByRole("button", { name: /^Color/ }));

    await expect(screen.getByRole("textbox", { name: "Hex" })).toHaveValue("#A7D3E8");
  },
};

export const Stress: Story = {
  tags: TEST_ONLY,
  args: {
    frame: { ...FRAME, kind: "caption", thickness: 48, captionRatio: 100, color: "#1f1d2b" },
  },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Caption height" })).toHaveValue("232");
  },
};
