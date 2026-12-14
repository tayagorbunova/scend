import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import { EvenFrameIcon, CaptionFrameIcon, LineFrameIcon, NoFrameIcon } from "../icons";
import { IconChoiceGroup, type IconChoiceOption } from "./icon-choice-group";

const FRAMES: IconChoiceOption<string>[] = [
  { id: "none", label: "None", icon: <NoFrameIcon /> },
  { id: "even", label: "Even", icon: <EvenFrameIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionFrameIcon /> },
  { id: "line", label: "Line", icon: <LineFrameIcon /> },
];

const meta = {
  component: IconChoiceGroup,
  parameters: { controls: { exclude: ["options", "selectedId"] } },
  args: {
    label: "Frame type",
    options: FRAMES,
    selectedId: "even",
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "14.5rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [selectedId, setSelectedId] = useState(args.selectedId);

    function select(id: string) {
      setSelectedId(id);
      args.onSelect(id);
    }

    return <IconChoiceGroup {...args} selectedId={selectedId} onSelect={select} />;
  },
} satisfies Meta<typeof IconChoiceGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "1.5rem" }}>
      <IconChoiceGroup {...args} selectedId="none" />
      <IconChoiceGroup {...args} selectedId="line" />
      <IconChoiceGroup
        {...args}
        options={[
          ...FRAMES.slice(0, 2),
          { id: "long", label: "Bordure avec légende", icon: <CaptionFrameIcon /> },
        ]}
        selectedId="long"
      />
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("radio", { name: "Caption" }));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};

export const TabFocusesTheChosenOption: Story = {
  tags: TEST_ONLY,
  args: { selectedId: "caption" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(canvas.getByRole("radio", { name: "Caption" })).toHaveFocus();
  },
};

export const ArrowKeysChooseTheNextOption: Story = {
  tags: TEST_ONLY,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");

    await expect(canvas.getByRole("radio", { name: "Caption" })).toBeChecked();
    await expect(args.onSelect).toHaveBeenCalledWith("caption");
  },
};
