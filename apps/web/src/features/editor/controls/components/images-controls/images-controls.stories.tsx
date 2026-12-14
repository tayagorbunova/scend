import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, screen, waitFor } from "storybook/test";
import { ApiError } from "@/lib/api/api-error";
import { IconButton } from "@/ui/icon-button";
import { ImageIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { DEFAULT_EDGE_SIZES, DEFAULT_PHOTO_PLACEMENT } from "../../../constants/editor-defaults";
import { EditorProvider } from "../../../state/editor-provider";
import type { EditorPhoto, EditorState } from "../../../types/editor-state";
import { AddImageButton } from "../add-image-button/add-image-button";
import { ImagesControls } from "./images-controls";

type ImagesStoryArgs = {
  photos: EditorPhoto[];
  selectedIndex: number | null;
  isPending: boolean;
  removeBackground: boolean;
  error: Error | null;
};

const COLOURS = ["#c9a54a", "#2b5ba8", "#5f8f5b", "#c8344a"];

function drawBottle(width: number, height: number, colour: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect x="${width * 0.2}" width="${width * 0.6}" height="${height}" rx="${width * 0.1}" fill="${colour}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function createPhoto(
  index: number,
  {
    url = drawBottle(300, 600, COLOURS[index % COLOURS.length] ?? "#c9a54a"),
    warning = null,
  }: Partial<Pick<EditorPhoto, "url" | "warning">> = {},
): EditorPhoto {
  return {
    id: `0f1d2c3b-4a59-4687-8b3c-${String(index).padStart(12, "0")}`,
    url,
    warning,
    naturalSize: null,
    placement: { ...DEFAULT_PHOTO_PLACEMENT, zIndex: index },
  };
}

function createPhotos(count: number) {
  return Array.from({ length: count }, (_, index) => createPhoto(index));
}

function createState({ photos, selectedIndex }: ImagesStoryArgs): EditorState {
  const selected = selectedIndex === null ? undefined : photos[selectedIndex];

  return {
    backgroundColor: "#e0458b",
    noise: 0.25,
    edge: { kind: "perforated", sizes: DEFAULT_EDGE_SIZES },
    frame: null,
    texts: [],
    photos,
    interaction: selected ? { kind: "photo", id: selected.id } : { kind: "none" },
  };
}

const meta = {
  parameters: { controls: { disable: true } },
  args: {
    photos: createPhotos(1),
    selectedIndex: 0,
    isPending: false,
    removeBackground: false,
    error: null,
  },
  render: (args) => {
    const upload = {
      isPending: args.isPending,
      error: args.error,
      removeBackground: args.removeBackground,
      setRemoveBackground: fn(),
      mutate: fn(),
    };

    return (
      <EditorProvider createInitialState={() => createState(args)}>
        <PopoverTrigger
          title="Images"
          titleAction={<AddImageButton upload={upload} />}
          trigger={
            <IconButton variant="ghost" label="Images">
              <ImageIcon />
            </IconButton>
          }
        >
          <ImagesControls upload={upload} />
        </PopoverTrigger>
      </EditorProvider>
    );
  },
} satisfies Meta<ImagesStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const openPanel: Story["play"] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Images" }));
};

export const Playground: Story = {};

export const Default: Story = {
  tags: TEST_ONLY,
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("button", { name: "Image 1", pressed: true })).toBeVisible();
  },
};

export const NoImages: Story = {
  tags: TEST_ONLY,
  args: { photos: [], selectedIndex: null },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.queryByRole("list", { name: "Images on the stamp" })).toBeNull();
    await expect(screen.getByText("No images on this stamp yet.")).toBeVisible();
  },
};

export const Several: Story = {
  tags: TEST_ONLY,
  args: { photos: createPhotos(3), selectedIndex: 1 },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("button", { name: "Image 2", pressed: true })).toBeVisible();
  },
};

export const LimitReached: Story = {
  tags: TEST_ONLY,
  args: { photos: createPhotos(4), selectedIndex: 3 },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("button", { name: "Add image" })).toBeDisabled();
    await expect(screen.getByText("A stamp holds up to 4 images.")).toBeVisible();
  },
};

export const Uploading: Story = {
  tags: TEST_ONLY,
  args: { isPending: true },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("progressbar", { name: "Uploading…" })).toBeVisible();
    await expect(screen.getByRole("button", { name: "Add image" })).toBeDisabled();
  },
};

export const MakingCutout: Story = {
  tags: TEST_ONLY,
  args: { isPending: true, removeBackground: true },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("progressbar", { name: "Making your cutout…" })).toBeVisible();
  },
};

export const UploadError: Story = {
  tags: TEST_ONLY,
  args: { error: new ApiError(422, "CANNOT_CUT_OUT") },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("alert")).toHaveTextContent(
      "This photo can't be cut out. Please try another one.",
    );
  },
};

export const CutoutWarning: Story = {
  tags: TEST_ONLY,
  args: { photos: [createPhoto(0, { warning: "uncertain" })] },
  play: async (context) => {
    await openPanel(context);

    await expect(screen.getByRole("status")).toHaveTextContent(
      "This cutout may be off. Try another photo if it doesn't look right.",
    );
  },
};

export const RemoveButtonShowsOnFocus: Story = {
  tags: TEST_ONLY,
  args: { photos: createPhotos(2), selectedIndex: 0 },
  play: async (context) => {
    await openPanel(context);
    screen.getByRole("button", { name: "Image 2" }).focus();
    await context.userEvent.tab();

    const remove = screen.getByRole("button", { name: "Remove image 2" });

    await expect(remove).toHaveFocus();
    await waitFor(() => expect(remove).toBeVisible());
  },
};

export const Stress: Story = {
  tags: TEST_ONLY,
  args: {
    photos: [
      createPhoto(0, { url: drawBottle(1600, 60, "#c9a54a"), warning: "uncertain" }),
      createPhoto(1, { url: drawBottle(60, 1600, "#2b5ba8") }),
      createPhoto(2, { url: "/missing-image.png", warning: "barely_changed" }),
      createPhoto(3, { url: drawBottle(6, 6, "#c8344a") }),
    ],
    selectedIndex: 2,
    removeBackground: true,
    error: new ApiError(429, "DAILY_LIMIT_REACHED"),
  },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
  play: openPanel,
};
