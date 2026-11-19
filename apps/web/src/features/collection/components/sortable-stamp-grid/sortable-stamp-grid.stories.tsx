import type { Stamp } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { CSSProperties } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { QueryProvider } from "@/lib/query/query-provider";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { SortableStampGrid } from "./sortable-stamp-grid";

const SAVE_ERROR = "Couldn’t save the new order, so the stamp went back. Please try again.";

function copyStamps(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const stamp = STORY_STAMPS[index % STORY_STAMPS.length]!;

    return createStoryStamp(
      100 + index,
      stamp.fragrance.name,
      stamp.fragrance.brand.name,
      stamp.design.backgroundColor,
    );
  });
}

const STRESS_STAMPS: Stamp[] = [
  createStoryStamp(
    200,
    "Baccarat Rouge 540 Extrait de Parfum Édition Limitée",
    "Maison Francis Kurkdjian",
    "#c8344a",
  ),
  createStoryStamp(201, "🌸", "🌸", "#e0458b"),
  {
    ...createStoryStamp(202, "Missing picture", "Chanel", "#3a2422"),
    thumbnailUrl: "/missing.webp",
  },
  createStoryStamp(203, "夜桜の香り", "資生堂", "#2b5ba8"),
  createStoryStamp(204, "عود ملكي", "أمواج", "#e39a1c"),
  createStoryStamp(205, "Y", "X", "#5f8f5b"),
  ...copyStamps(24),
];

const COLLECTION_STYLE = {
  "--collection-stamp-width": "10rem",
  "--collection-stamp-gap": "var(--space-4)",
  containerType: "inline-size",
  width: "32rem",
  maxWidth: "100%",
} as CSSProperties;

const meta = {
  component: SortableStampGrid,
  args: {
    stamps: [...STORY_STAMPS],
    saveError: null,
    isSaving: false,
    onMoveStart: fn(),
    onMove: fn(),
  },
  decorators: [
    (Story) => (
      <QueryProvider>
        <FocusAfterNavigationProvider>
          <div style={COLLECTION_STYLE}>
            <Story />
          </div>
        </FocusAfterNavigationProvider>
      </QueryProvider>
    ),
  ],
} satisfies Meta<typeof SortableStampGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: "grid", gap: "4rem" }}>
      <section aria-label="Your stamps">
        <SortableStampGrid {...args} />
      </section>
      <section aria-label="One stamp">
        <SortableStampGrid {...args} stamps={[STORY_STAMPS[0]]} />
      </section>
      <section aria-label="Save failed">
        <SortableStampGrid {...args} saveError={SAVE_ERROR} />
      </section>
    </div>
  ),
};

export const ManyStamps: Story = {
  args: { stamps: copyStamps(40) },
};

export const Stress: Story = {
  args: { stamps: STRESS_STAMPS, saveError: SAVE_ERROR },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
};

export const MovesAStampWithTheKeyboard: Story = {
  tags: TEST_ONLY,
  play: async ({ args, canvas }) => {
    const [first, second] = STORY_STAMPS;
    const firstLink = canvas.getAllByRole("link")[0]!;

    firstLink.focus();
    await userEvent.keyboard("[Space]");
    await screen.findByText(/is at number 1 of 6\.$/);
    await userEvent.keyboard("[ArrowRight]");
    await screen.findByText(/is now number 2 of 6\.$/);
    await userEvent.keyboard("[Space]");

    await waitFor(() =>
      expect(args.onMove).toHaveBeenCalledWith(first.id, [second, first, ...STORY_STAMPS.slice(2)]),
    );
  },
};

export const KeepsStampsAsLinks: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas }) => {
    const links = canvas.getAllByRole("link");

    await expect(links).toHaveLength(STORY_STAMPS.length);
    await expect(links[0]).toHaveAccessibleDescription(/To move this stamp, press Space/);
  },
};
