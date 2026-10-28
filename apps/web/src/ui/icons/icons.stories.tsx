import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as icons from ".";

const meta = {} satisfies Meta;

export default meta;

export const Gallery: StoryObj<typeof meta> = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
      {Object.entries(icons).map(([name, Icon]) => (
        <div key={name} style={{ display: "grid", justifyItems: "center", gap: "0.5rem" }}>
          <div style={{ width: "1.5rem", height: "1.5rem" }}>
            <Icon />
          </div>
          <span>{name}</span>
        </div>
      ))}
    </div>
  ),
};
