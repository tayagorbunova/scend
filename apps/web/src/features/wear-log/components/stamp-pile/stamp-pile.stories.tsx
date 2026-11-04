import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { CSSProperties } from "react";
import { STORY_STAMPS } from "../../helpers/story-wears";
import { StampPile } from "./stamp-pile";

const BROKEN_STAMP = { ...STORY_STAMPS[0], thumbnailUrl: "data:image/webp;base64,AAAA" };

const STATES = [
  { label: "One stamp", stamps: STORY_STAMPS.slice(0, 1) },
  { label: "Two stamps", stamps: STORY_STAMPS.slice(0, 2) },
  { label: "Four stamps", stamps: STORY_STAMPS.slice(0, 4) },
  { label: "Six stamps", stamps: STORY_STAMPS.slice(0, 6) },
  { label: "Picture failed", stamps: [BROKEN_STAMP, STORY_STAMPS[1]] },
];

const meta = {
  component: StampPile,
  parameters: { controls: { disable: true } },
  args: { stamps: STORY_STAMPS.slice(0, 2) },
} satisfies Meta<typeof StampPile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <StampPile stamps={state.stamps} />
        </section>
      ))}
      <section aria-label="Tilted" style={{ "--stamp-pile-tilt": "4deg" } as CSSProperties}>
        <StampPile stamps={STORY_STAMPS.slice(0, 4)} />
      </section>
    </div>
  ),
};
