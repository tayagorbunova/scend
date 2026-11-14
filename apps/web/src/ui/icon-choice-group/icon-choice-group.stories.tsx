import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { BorderIcon, CaptionBorderIcon, LineBorderIcon, NoBorderIcon } from "../icons";
import { IconChoiceGroup, type IconChoiceOption } from "./icon-choice-group";

const BORDERS: IconChoiceOption<string>[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

const meta = {
  component: IconChoiceGroup,
  parameters: { controls: { exclude: ["options", "selectedId"] } },
  args: {
    label: "Border type",
    options: BORDERS,
    selectedId: "frame",
    onSelect: fn(),
  },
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
          ...BORDERS.slice(0, 2),
          { id: "long", label: "Bordure avec légende", icon: <CaptionBorderIcon /> },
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
