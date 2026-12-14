import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import { IconButton } from "@/ui/icon-button";
import { BorderIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { EditorProvider } from "../../../state/editor-provider";
import type { EditorState, StampBorder } from "../../../types/editor-state";
import { BorderControls } from "./border-controls";

type BorderStoryArgs = {
  border: StampBorder | null;
};

const FRAME: StampBorder = {
  kind: "frame",
  thickness: 20,
  captionRatio: 7.5,
  color: "#ffffff",
  zIndex: 0,
};

function createState(border: StampBorder | null): EditorState {
  return {
    backgroundColor: "#e0458b",
    noise: 0.25,
    border,
    texts: [],
    photos: [],
    interaction: { kind: "none" },
  };
}

const meta = {
  parameters: { controls: { disable: true } },
  args: { border: FRAME },
  render: ({ border }) => (
    <EditorProvider createInitialState={() => createState(border)}>
      <PopoverTrigger
        trigger={
          <IconButton variant="ghost" label="Border">
            <BorderIcon />
          </IconButton>
        }
      >
        <BorderControls />
      </PopoverTrigger>
    </EditorProvider>
  ),
} satisfies Meta<BorderStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Border" }));
};

export const Playground: Story = {};

export const NoBorder: Story = {
  tags: TEST_ONLY,
  args: { border: null },
  play: openPanel,
};

export const Frame: Story = {
  tags: TEST_ONLY,
  play: openPanel,
};

export const Caption: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, kind: "caption" } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Caption height" })).toHaveValue("150");
  },
};

export const Line: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, kind: "line" } },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Inset" })).toBeInTheDocument();
  },
};

export const Thinnest: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, thickness: 2 } },
  play: openPanel,
};

export const Thickest: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, thickness: 48 } },
  play: openPanel,
};

export const CustomColor: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, color: "#a7d3e8" } },
  play: openPanel,
};

export const ColorPage: Story = {
  tags: TEST_ONLY,
  args: { border: { ...FRAME, color: "#a7d3e8" } },
  play: async (context) => {
    await openPanel(context);
    await context.userEvent.click(screen.getByRole("button", { name: /^Color/ }));

    await expect(screen.getByRole("textbox", { name: "Hex" })).toHaveValue("#A7D3E8");
  },
};

export const Stress: Story = {
  tags: TEST_ONLY,
  args: {
    border: { ...FRAME, kind: "caption", thickness: 48, captionRatio: 100, color: "#1f1d2b" },
  },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("slider", { name: "Caption height" })).toHaveValue("232");
  },
};
