import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { expect, fn } from "storybook/test";
import { createStoryPhotos } from "../../helpers/story-photos";
import type { Draft, DraftPhoto } from "../../types/draft";
import { DiaryComposer } from "./diary-composer";

type ComposerProps = ComponentProps<typeof DiaryComposer>;

const WRITING = "Wore it to the office. Softer than I remembered, and nobody said anything.";
const FILE = new File([""], "photo.jpg", { type: "image/jpeg" });

function readyPhotos(count: number): DraftPhoto[] {
  return createStoryPhotos(count).map((photo) => ({
    status: "ready",
    key: photo.id,
    previewUrl: photo.url,
    width: photo.width,
    height: photo.height,
    photo,
  }));
}

function withPhoto(status: "uploading" | "failed"): Draft {
  const [ready, other] = readyPhotos(2);
  const photo: DraftPhoto =
    status === "uploading"
      ? { ...other!, status, key: "uploading", file: FILE }
      : {
          ...other!,
          status,
          key: "failed",
          file: FILE,
          message: "A photo didn't upload. Try again or remove it.",
        };

  return { text: WRITING, photos: [ready!, photo] };
}

const BASE: ComposerProps = {
  mode: "new",
  label: "New diary entry",
  placeholder: "Write about Coco Mademoiselle…",
  draft: { text: "", photos: [] },
  isPending: false,
  isLocked: false,
  errorMessage: null,
  onTextChange: fn(),
  onAddPhotos: fn(),
  onRemovePhoto: fn(),
  onRetryPhotos: fn(),
  onSubmit: fn(),
};

const EDIT: ComposerProps = {
  ...BASE,
  mode: "edit",
  label: "Edit entry from 24 October",
  placeholder: "Write something, or keep a photo",
  draft: { text: WRITING, photos: readyPhotos(2) },
  onCancel: fn(),
};

const STATES: { label: string; props: ComposerProps; width?: string }[] = [
  { label: "Empty", props: BASE },
  { label: "Writing", props: { ...BASE, draft: { text: WRITING, photos: [] } } },
  { label: "Photo uploading", props: { ...BASE, draft: withPhoto("uploading") } },
  { label: "Photo failed", props: { ...BASE, draft: withPhoto("failed") } },
  { label: "Many photos", props: { ...BASE, draft: { text: WRITING, photos: readyPhotos(8) } } },
  {
    label: "Over the photo limit",
    props: { ...BASE, draft: { text: "", photos: readyPhotos(21) } },
  },
  {
    label: "Posting",
    props: { ...BASE, draft: { text: WRITING, photos: readyPhotos(1) }, isPending: true },
  },
  {
    label: "Post failed",
    props: {
      ...BASE,
      draft: { text: WRITING, photos: readyPhotos(1) },
      errorMessage: "Couldn't post your entry. Please try again.",
    },
  },
  { label: "Editing", props: EDIT },
  { label: "Saving an edit", props: { ...EDIT, isPending: true } },
  {
    label: "Edit failed",
    props: { ...EDIT, errorMessage: "Couldn't save your changes. Please try again." },
  },
  {
    label: "Locked by another write",
    props: { ...BASE, draft: { text: WRITING, photos: [] }, isLocked: true },
  },
  {
    label: "Narrowest width",
    props: { ...BASE, draft: withPhoto("failed") },
    width: "min(100%, 17rem)",
  },
];

const meta = {
  component: DiaryComposer,
  parameters: { controls: { disable: true } },
  args: BASE,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "48rem", background: "var(--color-surface)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DiaryComposer>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label} style={{ width: state.width }}>
          <DiaryComposer {...state.props} />
        </section>
      ))}
    </div>
  ),
};

export const PostNeedsTextOrAPhoto: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Post" })).toBeDisabled();
  },
};

export const EditStartsWithTheCursorAtTheEnd: Story = {
  tags: TEST_ONLY,
  args: { ...EDIT, autoFocus: true },
  play: async ({ canvas }) => {
    const field = canvas.getByRole<HTMLTextAreaElement>("textbox", {
      name: "Edit entry from 24 October",
    });

    await expect(field).toHaveFocus();
    await expect(field.selectionStart).toBe(WRITING.length);
  },
};
