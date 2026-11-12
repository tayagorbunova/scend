import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { expect } from "storybook/test";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { createStoryWear } from "../../helpers/story-wears";
import { WearEntry } from "./wear-entry";

type EntryProps = ComponentProps<typeof WearEntry>;

const [COCO, BLEU, JADORE, WOOD] = STORY_STAMPS;

const LONG_NAME = createStoryStamp(
  10,
  "Mademoiselle Intense Extraordinaire Absolue Édition Limitée No. 22",
  "Chanel",
  "#c8344a",
);

const OTHER_SCRIPT = createStoryStamp(11, "ジャドール ロール・オン", "ディオール", "#e39a1c");

function entry(
  index: number,
  stamps: EntryProps["stamps"],
  details: Parameters<typeof createStoryWear>[3] = {},
  wornOn = "2026-11-01",
): EntryProps {
  return { wear: createStoryWear(index, wornOn, stamps, details), stamps };
}

const SINGLE = entry(0, [COCO], { timesOfDay: ["evening"], occasions: ["date"] });

const STATES: { label: string; props: EntryProps; width?: string }[] = [
  { label: "Single", props: SINGLE },
  {
    label: "Layered",
    props: entry(1, [BLEU, JADORE, WOOD], { occasions: ["work"], moods: ["confident"] }),
  },
  {
    label: "Every answer",
    props: entry(2, [JADORE], {
      timesOfDay: ["morning", "evening"],
      occasions: ["travel", "special-occasion"],
      moods: ["happy", "energetic"],
      weather: ["sunny", "windy"],
      temperatures: ["warm"],
      note: "Wore it on the train to Porto.",
    }),
  },
  { label: "No answers", props: entry(3, [WOOD]) },
  {
    label: "Eight fragrances, named two and counted",
    props: entry(7, [...STORY_STAMPS, LONG_NAME, OTHER_SCRIPT], { occasions: ["travel"] }),
  },
  { label: "The widest date", props: entry(8, [JADORE], {}, "2026-09-30") },
  { label: "Last year", props: entry(9, [BLEU], { note: "Midnight." }, "2025-12-31") },
  {
    label: "Long note",
    props: entry(4, [COCO], {
      note: "First wear after the summer, and it feels completely different in the cold. The citrus opening is gone in ten minutes and then it's just warm patchouli and something powdery that lasts until the evening.",
    }),
  },
  { label: "Long and non-Latin names", props: entry(5, [LONG_NAME, OTHER_SCRIPT]) },
  {
    label: "An unbroken word",
    props: entry(6, [BLEU], { note: "Donaudampfschifffahrtsgesellschaftskapitänsmütze" }),
  },
  { label: "Narrowest width", props: SINGLE, width: "min(100%, 17rem)" },
];

const meta = {
  component: WearEntry,
  parameters: { controls: { disable: true } },
  args: SINGLE,
  render: (args) => (
    <ul style={{ maxWidth: "40rem", listStyle: "none" }}>
      <WearEntry {...args} />
    </ul>
  ),
} satisfies Meta<typeof WearEntry>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem", maxWidth: "40rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label} style={{ width: state.width }}>
          <ul style={{ listStyle: "none" }}>
            <WearEntry {...state.props} />
          </ul>
        </section>
      ))}
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();

    await expect(
      canvas.getByRole("link", { name: /^Edit wear of Coco Mademoiselle, / }),
    ).toHaveFocus();
  },
};
