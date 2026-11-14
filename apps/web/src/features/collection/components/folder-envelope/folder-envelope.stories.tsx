import type { Stamp } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import { toPastel } from "../../helpers/to-pastel";
import { FolderEnvelope, MakingEnvelope } from "./folder-envelope";

const DRAFTS: Stamp[] = STORY_STAMPS.map((stamp) => ({ ...stamp, status: "draft" }));

const MISSING_PICTURES: Stamp[] = DRAFTS.map((stamp) => ({
  ...stamp,
  thumbnailUrl: `/missing/${stamp.id}.webp`,
}));

const ONE_LONG_NAME: Stamp = {
  ...createStoryStamp(40, "Portrait of a Lady Eau de Parfum Extrait", "Frédéric Malle", "#5b2a3c"),
  status: "draft",
};

const STATES: {
  label: string;
  name: string;
  stamps: Stamp[];
  total: number;
  tint?: string;
  isOpen?: boolean;
}[] = [
  { label: "Closed", name: "Drafts", stamps: DRAFTS, total: 6 },
  { label: "Open", name: "Drafts", stamps: DRAFTS, total: 6, isOpen: true },
  { label: "One stamp", name: "Drafts", stamps: [ONE_LONG_NAME], total: 1 },
  { label: "Two stamps", name: "Drafts", stamps: DRAFTS.slice(0, 2), total: 2 },
  { label: "Many stamps", name: "Drafts", stamps: DRAFTS, total: 40 },
  { label: "Missing pictures", name: "Drafts", stamps: MISSING_PICTURES, total: 6 },
  { label: "Huge count", name: "Drafts", stamps: DRAFTS, total: 9999 },
  { label: "Pink folder", name: "Date night", stamps: DRAFTS, total: 6, tint: toPastel("#e0458b") },
  {
    label: "Blue folder, open",
    name: "Summer",
    stamps: DRAFTS,
    total: 6,
    tint: toPastel("#1e3a8a"),
    isOpen: true,
  },
  { label: "Empty folder", name: "Gifts", stamps: [], total: 0, tint: toPastel("#2f9e44") },
  {
    label: "Long name",
    name: "Everything I wear to the office in winter",
    stamps: DRAFTS.slice(0, 3),
    total: 3,
    tint: toPastel("#f08c00"),
  },
];

const meta = {
  component: FolderEnvelope,
  args: {
    name: "Drafts",
    total: 6,
    stamps: DRAFTS,
    href: "/collection/drafts",
    transitionName: "collection-drafts-envelope",
    isOpen: false,
  },
  decorators: [
    (Story) => (
      <div style={{ width: "11rem", background: "var(--color-background)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FolderEnvelope>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 9rem)", gap: "2rem" }}>
      {STATES.map((state, index) => (
        <section key={state.label} aria-label={state.label}>
          <FolderEnvelope
            name={state.name}
            total={state.total}
            stamps={state.stamps}
            href={`/collection/folders/${index}`}
            transitionName={`story-envelope-${index}`}
            tint={state.tint}
            isOpen={state.isOpen ?? false}
          />
        </section>
      ))}
    </div>
  ),
};

export const Making: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 9rem)", gap: "2rem" }}>
      <MakingEnvelope name="New folder" total={0} stamps={[]} isNew />
      <MakingEnvelope
        name="Date night"
        total={3}
        stamps={DRAFTS.slice(0, 3)}
        tint={toPastel("#e0458b")}
        isNew={false}
      />
    </div>
  ),
};

export const ReadsAsTheNameAndTheCountOnly: Story = {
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
  args: { stamps: MISSING_PICTURES },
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
