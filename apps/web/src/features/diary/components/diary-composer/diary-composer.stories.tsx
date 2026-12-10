import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import type { DiaryPhoto } from "@scend/contracts";
import { expect, fn, waitFor, within } from "storybook/test";
import { createStoryPhoto, createStoryPhotos } from "../../helpers/story-photos";
import type { Draft, DraftPhoto } from "../../types/draft";
import { DiaryComposer } from "./diary-composer";

type ComposerProps = ComponentProps<typeof DiaryComposer>;
type NewProps = Extract<ComposerProps, { mode: "new" }>;
type EditProps = Extract<ComposerProps, { mode: "edit" }>;

const WRITING = "Wore it to the office. Softer than I remembered, and nobody said anything.";
const LONG_NAME = "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026";
const LONG_TEXT = [
  "First wear after the summer, and it feels completely different in the cold. The citrus opening is gone in ten minutes and then it's just warm patchouli and something powdery.",
  "Wore it to the theatre, then to a late dinner. By midnight it had become a skin scent but my coat still smelled of it the next morning.",
  "Bought from https://www.example-fragrance-shop.com/collections/chanel/coco-mademoiselle-eau-de-parfum-intense-100ml?variant=4412f94e9c5f496f8e0e2a8a1420d5dc",
  "Donaudampfschifffahrtsgesellschaftskapitänsmütze, no spaces at all.",
  "Second day: still there on the scarf. Third day: still there on the scarf.",
].join("\n\n");
const OTHER_SCRIPTS =
  "عطر جميل جداً، يدوم طويلاً على الوشاح.\nНочь в Париже 🌸🍊✨\n東京で初めてつけた。";
const FILE = new File([""], "photo.jpg", { type: "image/jpeg" });
const PHOTO_TOO_LARGE = "This photo is too large. Please use a smaller one.";
const HEIC_NOT_SUPPORTED = "HEIC photos aren't supported yet. Please use JPEG or PNG.";

function toReadyPhoto(photo: DiaryPhoto): DraftPhoto {
  return {
    status: "ready",
    key: photo.id,
    previewUrl: photo.url,
    size: { width: photo.width, height: photo.height },
    photo,
  };
}

function readyPhotos(count: number): DraftPhoto[] {
  return createStoryPhotos(count).map(toReadyPhoto);
}

function withPhoto(status: "uploading" | "failed" | "rejected"): Draft {
  const [ready, other] = readyPhotos(2);
  const photos: Record<typeof status, DraftPhoto> = {
    uploading: { ...other!, status: "uploading", key: "uploading", file: FILE },
    failed: { ...other!, status: "failed", key: "failed", file: FILE },
    rejected: { ...other!, status: "rejected", key: "rejected", message: PHOTO_TOO_LARGE },
  };

  return { text: WRITING, photos: [ready!, photos[status]] };
}

function withMixedFailures(): Draft {
  const [tooLarge, heic, failed] = readyPhotos(3);

  return {
    text: WRITING,
    photos: [
      { ...tooLarge!, status: "rejected", key: "too-large", message: PHOTO_TOO_LARGE },
      { ...heic!, status: "rejected", key: "heic", message: HEIC_NOT_SUPPORTED },
      { ...failed!, status: "failed", key: "failed", file: FILE },
    ],
  };
}

const EXTREME_SHAPES = [
  createStoryPhoto(0, 4000, 1000),
  createStoryPhoto(1, 1000, 3000),
  createStoryPhoto(2, 24, 24),
].map(toReadyPhoto);

const BASE: NewProps = {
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

const EDIT: EditProps = {
  ...BASE,
  mode: "edit",
  isOpen: true,
  label: "Edit entry from 24 October",
  placeholder: "Write something, or keep a photo",
  draft: { text: WRITING, photos: readyPhotos(2) },
  onCancel: fn(),
};

const STATES: { label: string; props: ComposerProps; width?: string }[] = [
  { label: "Closed", props: BASE },
  { label: "Writing", props: { ...BASE, draft: { text: WRITING, photos: [] } } },
  { label: "Very short text", props: { ...BASE, draft: { text: "ok", photos: [] } } },
  { label: "Long text", props: { ...BASE, draft: { text: LONG_TEXT, photos: [] } } },
  { label: "Other scripts", props: { ...BASE, draft: { text: OTHER_SCRIPTS, photos: [] } } },
  { label: "Photos only", props: { ...BASE, draft: { text: "", photos: readyPhotos(2) } } },
  { label: "Photo uploading", props: { ...BASE, draft: withPhoto("uploading") } },
  { label: "Photo failed", props: { ...BASE, draft: withPhoto("failed") } },
  { label: "Photo rejected", props: { ...BASE, draft: withPhoto("rejected") } },
  { label: "Two rejected and one failed", props: { ...BASE, draft: withMixedFailures() } },
  {
    label: "Panorama, tall and tiny photos",
    props: { ...BASE, draft: { text: "", photos: EXTREME_SHAPES } },
  },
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
  { label: "Edit, just before it opens", props: { ...EDIT, isOpen: false } },
  { label: "Editing text only", props: { ...EDIT, draft: { text: WRITING, photos: [] } } },
  { label: "Editing photos only", props: { ...EDIT, draft: { text: "", photos: readyPhotos(2) } } },
  { label: "Edit emptied", props: { ...EDIT, draft: { text: "", photos: [] } } },
  { label: "Edit, photo uploading", props: { ...EDIT, draft: withPhoto("uploading") } },
  { label: "Edit, photo failed", props: { ...EDIT, draft: withPhoto("failed") } },
  { label: "Edit, photo rejected", props: { ...EDIT, draft: withPhoto("rejected") } },
  {
    label: "Edit, many photos",
    props: { ...EDIT, draft: { text: WRITING, photos: readyPhotos(9) } },
  },
  { label: "Saving an edit", props: { ...EDIT, isPending: true } },
  {
    label: "Edit failed",
    props: { ...EDIT, errorMessage: "Couldn't save your changes. Please try again." },
  },
  { label: "Edit locked by another write", props: { ...EDIT, isLocked: true } },
  {
    label: "Editing at the narrowest width",
    props: { ...EDIT, draft: { ...withPhoto("failed"), text: LONG_TEXT } },
    width: "min(100%, 17rem)",
  },
  {
    label: "Locked by another write",
    props: { ...BASE, draft: { text: WRITING, photos: [] }, isLocked: true },
  },
  {
    label: "Closed, long name, narrowest width",
    props: { ...BASE, placeholder: `Write about ${LONG_NAME}…` },
    width: "min(100%, 17rem)",
  },
  {
    label: "Narrowest width",
    props: { ...BASE, draft: withPhoto("failed") },
    width: "min(100%, 17rem)",
  },
];

const meta: Meta<typeof DiaryComposer> = {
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
};

export default meta;

type Story = StoryObj<typeof DiaryComposer>;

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

export const PostAppearsOnceYouFocusTheField: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("button", { name: "Post" })).toBeNull();

    await userEvent.click(canvas.getByRole("textbox", { name: "New diary entry" }));

    await waitFor(() => expect(canvas.getByRole("button", { name: "Post" })).toBeVisible());
  },
};

export const PostNeedsTextOrAPhoto: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "New diary entry" }));

    await expect(canvas.getByRole("button", { name: "Post" })).toBeDisabled();
  },
};

export const PickingPhotosReturnsTheCursorToTheText: Story = {
  tags: TEST_ONLY,
  args: { draft: { text: WRITING, photos: [] } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const fileInput = canvasElement.querySelector<HTMLInputElement>('input[type="file"]');

    await userEvent.upload(fileInput!, FILE);

    const field = canvas.getByRole<HTMLTextAreaElement>("textbox", { name: "New diary entry" });

    await expect(field).toHaveFocus();
    await expect(field.selectionStart).toBe(WRITING.length);
  },
};

export const TryAgainInTheMessageRetriesTheUpload: Story = {
  tags: TEST_ONLY,
  args: { draft: withPhoto("failed") },
  play: async ({ args, canvas, userEvent }) => {
    const message = canvas.getByRole("alert");

    await userEvent.click(within(message).getByRole("button", { name: "Try again" }));

    await expect(args.onRetryPhotos).toHaveBeenCalledOnce();
  },
};

export const ARejectedPhotoOffersNoRetryBecauseItWouldFailAgain: Story = {
  tags: TEST_ONLY,
  args: { draft: withPhoto("rejected") },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(PHOTO_TOO_LARGE);
    await expect(canvas.queryByRole("button", { name: "Try again" })).toBeNull();
  },
};

function NewWithFailedPhoto() {
  const [draft, setDraft] = useState<Draft>(withPhoto("failed"));

  function retryPhotos() {
    setDraft((current) => ({
      ...current,
      photos: current.photos.map((photo): DraftPhoto =>
        photo.status === "failed" ? { ...photo, status: "uploading" } : photo,
      ),
    }));
  }

  return <DiaryComposer {...BASE} draft={draft} onRetryPhotos={retryPhotos} />;
}

export const TryingAgainReturnsTheCursorToTheText: Story = {
  tags: TEST_ONLY,
  render: () => <NewWithFailedPhoto />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));

    const field = canvas.getByRole<HTMLTextAreaElement>("textbox", { name: "New diary entry" });

    await expect(canvas.queryByRole("button", { name: "Try again" })).toBeNull();
    await expect(field).toHaveFocus();
    await expect(field.selectionStart).toBe(WRITING.length);
  },
};

function EditWithRemovablePhotos() {
  const [draft, setDraft] = useState<Draft>({ text: WRITING, photos: readyPhotos(2) });

  function removePhoto(key: DraftPhoto["key"]) {
    setDraft((current) => ({
      ...current,
      photos: current.photos.filter((photo) => photo.key !== key),
    }));
  }

  return <DiaryComposer {...EDIT} draft={draft} onRemovePhoto={removePhoto} />;
}

export const RemovingAPhotoReturnsTheCursorToTheText: Story = {
  tags: TEST_ONLY,
  render: () => <EditWithRemovablePhotos />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Remove photo 1" }));

    const field = canvas.getByRole<HTMLTextAreaElement>("textbox", {
      name: "Edit entry from 24 October",
    });

    await expect(canvas.getAllByRole("button", { name: /^Remove photo/ })).toHaveLength(1);
    await expect(field).toHaveFocus();
    await expect(field.selectionStart).toBe(WRITING.length);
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
