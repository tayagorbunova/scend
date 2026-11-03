import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { expect, fn, screen } from "storybook/test";
import { createStoryEntry, createStoryPhotos } from "../../helpers/story-photos";
import { DiaryEntry } from "./diary-entry";

type EntryProps = ComponentProps<typeof DiaryEntry>;

const TEXT =
  "Dinner on Rua da Rosa with Anya. Someone at the next table asked what I was wearing 🙂";

const LONG_TEXT = [
  "First wear after the summer, and it feels completely different in the cold. The citrus opening is gone in ten minutes and then it's just warm patchouli and something powdery.",
  "Bought from https://www.example-fragrance-shop.com/collections/chanel/coco-mademoiselle-eau-de-parfum-intense-100ml?variant=4412f94e9c5f496f8e0e2a8a1420d5dc",
  "Donaudampfschifffahrtsgesellschaftskapitänsmütze",
].join("\n\n");

const BASE: EntryProps = {
  entry: createStoryEntry(0, TEXT, createStoryPhotos(3)),
  deletion: null,
  isLocked: false,
  onEdit: fn(),
  onAskToDelete: fn(),
  onCancelDelete: fn(),
  onConfirmDelete: fn(),
};

const STATES: { label: string; props: EntryProps; width?: string }[] = [
  { label: "Text and photos", props: BASE },
  { label: "Text only", props: { ...BASE, entry: createStoryEntry(1, "Second day in a row.") } },
  {
    label: "Photos only",
    props: { ...BASE, entry: createStoryEntry(2, "", createStoryPhotos(1)) },
  },
  {
    label: "Notes with line breaks",
    props: {
      ...BASE,
      entry: createStoryEntry(
        3,
        "Top: orange, bergamot\nHeart: rose, jasmine\nBase: patchouli, vanilla",
      ),
    },
  },
  { label: "Very long text", props: { ...BASE, entry: createStoryEntry(4, LONG_TEXT) } },
  {
    label: "Other scripts and emoji",
    props: {
      ...BASE,
      entry: createStoryEntry(5, "عطر جميل جداً 🌸 東京で初めてつけた。Ночь в Париже."),
    },
  },
  {
    label: "From another year",
    props: {
      ...BASE,
      entry: { ...createStoryEntry(6, "Old one"), createdAt: "2025-03-01T12:00:00.000Z" },
    },
  },
  { label: "Locked by another write", props: { ...BASE, isLocked: true } },
  { label: "Deleting", props: { ...BASE, deletion: { status: "pending" } } },
  { label: "Narrowest width", props: BASE, width: "min(100%, 17rem)" },
];

const meta = {
  component: DiaryEntry,
  parameters: { controls: { disable: true } },
  args: BASE,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "48rem", background: "var(--color-surface)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DiaryEntry>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label} style={{ width: state.width }}>
          <DiaryEntry {...state.props} />
        </section>
      ))}
    </div>
  ),
};

export const DeleteConfirm: Story = {
  tags: TEST_ONLY,
  args: { deletion: { status: "confirming" } },
  play: async () => {
    await expect(await screen.findByRole("dialog", { name: "Delete this entry?" })).toBeVisible();
  },
};

export const DeleteFailed: Story = {
  tags: TEST_ONLY,
  args: { deletion: { status: "error", message: "Couldn't delete this entry. Please try again." } },
  play: async () => {
    await expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't delete this entry.");
  },
};

export const ButtonsNameTheEntry: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: /^Edit entry from \d+ \w+$/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: /^Delete entry from \d+ \w+$/ })).toBeVisible();
  },
};
