import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { pickDateMark } from "../../helpers/pick-date-mark";
import { createStoryWear, STORY_STAMPS } from "../../helpers/story-wears";
import { DateMark } from "./date-mark";

const CANDIDATES = Array.from({ length: 200 }, (_, index) =>
  createStoryWear(index, "2026-11-01", [STORY_STAMPS[0]]),
);

function firstWearWith(matches: (mark: ReturnType<typeof pickDateMark>) => boolean) {
  return CANDIDATES.find((wear) => matches(pickDateMark(wear.id))) ?? CANDIDATES[0]!;
}

const SHAPES = (["ring", "oval", "box", "scallop"] as const).map((shape) => ({
  label: shape,
  wear: firstWearWith((mark) => mark.shape === shape),
}));

const INKS = (["navy", "rose", "ochre", "teal", "indigo", "plum"] as const).map((ink) => ({
  label: ink,
  wear: firstWearWith((mark) => mark.ink === ink),
}));

const meta = {
  component: DateMark,
  parameters: { controls: { disable: true } },
  args: { wear: SHAPES[0]!.wear },
} satisfies Meta<typeof DateMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {[
        { label: "Each shape", marks: SHAPES },
        { label: "Each ink", marks: INKS },
        {
          label: "Another year",
          marks: SHAPES.map((mark) => ({ ...mark, wear: { ...mark.wear, wornOn: "2025-02-14" } })),
        },
      ].map((group) => (
        <section
          key={group.label}
          aria-label={group.label}
          style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2rem" }}
        >
          {group.marks.map((mark) => (
            <DateMark key={mark.label} wear={mark.wear} />
          ))}
        </section>
      ))}
    </div>
  ),
};
