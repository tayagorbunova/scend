import { MOODS, OCCASIONS, TEMPERATURES, TIMES_OF_DAY, WEATHER, type Wear } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { WearTags } from "./wear-tags";

type Answers = Pick<Wear, "timesOfDay" | "occasions" | "moods" | "weather" | "temperatures">;

const NONE: Answers = { timesOfDay: [], occasions: [], moods: [], weather: [], temperatures: [] };

const STATES: { label: string; wear: Answers }[] = [
  {
    label: "Every answer",
    wear: {
      timesOfDay: [...TIMES_OF_DAY],
      occasions: [...OCCASIONS],
      moods: [...MOODS],
      weather: [...WEATHER],
      temperatures: [...TEMPERATURES],
    },
  },
  { label: "One answer", wear: { ...NONE, occasions: ["night-out"] } },
  { label: "No answers", wear: NONE },
];

const meta = {
  component: WearTags,
  parameters: { controls: { disable: true } },
  args: { wear: { ...NONE, timesOfDay: ["evening"], occasions: ["date"], moods: ["romantic"] } },
} satisfies Meta<typeof WearTags>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem", maxWidth: "40rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <WearTags wear={state.wear} />
        </section>
      ))}
    </div>
  ),
};
