import type { FolderSummary, Stamp, StampList } from "@scend/contracts";
import { useSelectedLayoutSegments } from "@storybook/nextjs-vite/navigation.mock";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { expect } from "storybook/test";
import { createStoryStamp, STORY_STAMPS, storyId } from "@/lib/story-stamps";
import { Shelf } from "./shelf";

const DRAFTS: StampList = {
  items: STORY_STAMPS.slice(0, 3).map((stamp): Stamp => ({ ...stamp, status: "draft" })),
  total: 3,
};

const NO_DRAFTS: StampList = { items: [], total: 0 };

const FOLDERS: FolderSummary[] = [
  {
    id: storyId("f01d", 1),
    name: "Date night",
    color: "#e0458b",
    total: 12,
    previewStamps: STORY_STAMPS.slice(0, 6),
  },
  {
    id: storyId("f01d", 2),
    name: "Summer",
    color: "#3b82f6",
    total: 2,
    previewStamps: STORY_STAMPS.slice(2, 4),
  },
  { id: storyId("f01d", 3), name: "Gifts", color: "#ffffff", total: 0, previewStamps: [] },
];

const MANY_FOLDERS: FolderSummary[] = [
  ...FOLDERS,
  {
    id: storyId("f01d", 4),
    name: "Everything I wear to the office in winter",
    color: "#f08c00",
    total: 1,
    previewStamps: [createStoryStamp(40, "Portrait of a Lady", "Frédéric Malle", "#5b2a3c")],
  },
  {
    id: storyId("f01d", 5),
    name: "Green",
    color: "#2f9e44",
    total: 9999,
    previewStamps: STORY_STAMPS.slice(1, 5),
  },
];

const meta = {
  component: Shelf,
  args: { drafts: DRAFTS, folders: FOLDERS },
  decorators: [
    (Story) => (
      <FocusAfterNavigationProvider>
        <div style={{ containerType: "inline-size", width: "32rem", maxWidth: "100%" }}>
          <Story />
        </div>
      </FocusAfterNavigationProvider>
    ),
  ],
  beforeEach: () => {
    useSelectedLayoutSegments.mockReturnValue([]);
  },
} satisfies Meta<typeof Shelf>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <section aria-label="Drafts and folders">
        <Shelf drafts={DRAFTS} folders={FOLDERS} />
      </section>
      <section aria-label="No folders">
        <Shelf drafts={DRAFTS} folders={[]} />
      </section>
      <section aria-label="No drafts or folders">
        <Shelf drafts={NO_DRAFTS} folders={[]} />
      </section>
      <section aria-label="Many folders">
        <Shelf drafts={DRAFTS} folders={MANY_FOLDERS} />
      </section>
    </div>
  ),
};

export const Narrow: Story = {
  args: { folders: MANY_FOLDERS },
  decorators: [
    (Story) => (
      <div style={{ containerType: "inline-size", width: "17rem" }}>
        <Story />
      </div>
    ),
  ],
};

export const FolderOpen: Story = {
  tags: TEST_ONLY,
  beforeEach: () => {
    useSelectedLayoutSegments.mockReturnValue(["folders", storyId("f01d", 1)]);
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Date night 12" });

    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link).toHaveAttribute("href", "/collection");
  },
};

export const DraftsOpen: Story = {
  tags: TEST_ONLY,
  beforeEach: () => {
    useSelectedLayoutSegments.mockReturnValue(["drafts"]);
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Drafts 3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};

export const LinksEachFolderAndANewOne: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Summer 2" })).toHaveAttribute(
      "href",
      `/collection/folders/${storyId("f01d", 2)}`,
    );
    await expect(canvas.getByRole("link", { name: "New folder" })).toHaveAttribute(
      "href",
      "/collection/folders/new",
    );
  },
};
