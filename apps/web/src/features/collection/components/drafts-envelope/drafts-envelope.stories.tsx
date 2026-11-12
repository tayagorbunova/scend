import type { Stamp } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { DraftsEnvelope } from "./drafts-envelope";

const DRAFTS: Stamp[] = STORY_STAMPS.map((stamp) => ({ ...stamp, status: "draft" }));

const MISSING_PICTURES: Stamp[] = DRAFTS.map((stamp) => ({
  ...stamp,
  thumbnailUrl: `/missing/${stamp.id}.webp`,
}));

const ONE_LONG_NAME: Stamp = {
  ...createStoryStamp(40, "Portrait of a Lady Eau de Parfum Extrait", "Frédéric Malle", "#5b2a3c"),
  status: "draft",
};

const STATES: { label: string; drafts: Stamp[]; total: number; isOpen?: boolean }[] = [
  { label: "Closed", drafts: DRAFTS, total: 6 },
  { label: "Open", drafts: DRAFTS, total: 6, isOpen: true },
  { label: "One draft", drafts: [ONE_LONG_NAME], total: 1 },
  { label: "Two drafts", drafts: DRAFTS.slice(0, 2), total: 2 },
  { label: "Many drafts", drafts: DRAFTS, total: 40 },
  { label: "Missing pictures", drafts: MISSING_PICTURES, total: 6 },
  { label: "Huge count", drafts: DRAFTS, total: 9999 },
];

const meta = {
  component: DraftsEnvelope,
  args: { drafts: DRAFTS, total: 6, isOpen: false },
  decorators: [
    (Story) => (
      <div style={{ background: "var(--color-background)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DraftsEnvelope>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", maxWidth: "320px" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <DraftsEnvelope
            drafts={state.drafts}
            total={state.total}
            isOpen={state.isOpen ?? false}
          />
        </section>
      ))}
    </div>
  ),
};

export const ReadsAsDraftsAndTheCountOnly: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Drafts 6" })).toBeVisible();
  },
};

export const OpenIsTheCurrentPageAndLinksBack: Story = {
  tags: TEST_ONLY,
  args: { isOpen: true },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Drafts 6" });

    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toHaveAttribute("href", "/collection");
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("link")).toHaveFocus();
  },
};

export const KeepsStampShapesWhenPicturesFail: Story = {
  tags: TEST_ONLY,
  args: { drafts: MISSING_PICTURES },
  play: async ({ canvasElement }) => {
    const thumbnails = [...canvasElement.querySelectorAll<HTMLElement>("[data-status]")];

    await waitFor(() =>
      expect(thumbnails.every((thumbnail) => thumbnail.dataset.status === "failed")).toBe(true),
    );

    for (const thumbnail of thumbnails) {
      await expect(thumbnail.offsetHeight).toBeCloseTo((thumbnail.offsetWidth * 600) / 420, -1);
    }
  },
};
