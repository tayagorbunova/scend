import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps, CSSProperties } from "react";
import { Callout } from "./callout";

type CalloutProps = ComponentProps<typeof Callout>;

const TARGET_WIDTH = "4rem";

const TARGET: CSSProperties = {
  width: TARGET_WIDTH,
  height: "3rem",
  border: "2px dashed currentColor",
  borderRadius: "0.25rem",
};

function Pointing({ placement, align, isOpen, children }: CalloutProps) {
  const padding = `calc(${TARGET_WIDTH} / 2 + 1rem)`;
  const side = align === "start" ? "paddingLeft" : "paddingRight";
  const callout = (
    <div style={{ [side]: padding }}>
      <Callout placement={placement} align={align} isOpen={isOpen}>
        {children}
      </Callout>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      {placement === "top" && callout}
      <div style={{ display: "flex", justifyContent: `flex-${align}`, padding: "0 1rem" }}>
        <div style={TARGET} />
      </div>
      {placement === "bottom" && callout}
    </div>
  );
}

const meta = {
  component: Callout,
  args: {
    placement: "top",
    align: "start",
    isOpen: true,
    children: "Pick a fragrance",
  },
  argTypes: {
    placement: { control: "inline-radio", options: ["top", "bottom"] },
    align: { control: "inline-radio", options: ["start", "end"] },
    isOpen: { control: "boolean" },
    children: { control: "text" },
  },
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <Pointing {...args} />
    </div>
  ),
} satisfies Meta<typeof Callout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, min(100%, 20rem))",
        gap: "2rem",
      }}
    >
      <Pointing placement="top" align="start">
        Pick a fragrance
      </Pointing>
      <Pointing placement="top" align="end">
        Pick a fragrance
      </Pointing>
      <Pointing placement="bottom" align="start">
        Change the date
      </Pointing>
      <Pointing placement="bottom" align="end">
        Change the date
      </Pointing>
      <Pointing placement="top" align="start" isOpen={false}>
        Closed
      </Pointing>
      <Pointing placement="bottom" align="end">
        Wählen Sie hier den Duft aus, den Sie heute tragen, oder mehrere zum Schichten 🌸
      </Pointing>
    </div>
  ),
};
