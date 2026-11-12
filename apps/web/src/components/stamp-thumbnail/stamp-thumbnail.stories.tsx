import { STAMP_HEIGHT, STAMP_WIDTH, type StampDesign } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, waitFor } from "storybook/test";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { StampThumbnail } from "./stamp-thumbnail";

const BROKEN_PICTURE_URL = "/missing-stamp-picture.webp";

const DESIGN: Pick<StampDesign, "backgroundColor" | "texts"> = {
  backgroundColor: "#e0458b",
  texts: [
    {
      id: "brand",
      text: "Maison Francis Kurkdjian",
      x: 32,
      y: 32,
      fontSize: 32,
      fill: "#ffffff",
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
    {
      id: "fragrance",
      text: "Baccarat Rouge 540 Extrait de Parfum",
      x: 32,
      y: 75,
      fontSize: 24,
      fill: "#ffffff",
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
    },
  ],
};

function drawStampPicture(design: typeof DESIGN) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}"><path d="${STAMP_OUTLINE_PATH}" fill="${design.backgroundColor}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const LOADED = { thumbnailUrl: drawStampPicture(DESIGN), design: DESIGN };
const FAILED = { thumbnailUrl: BROKEN_PICTURE_URL, design: DESIGN };

const meta = {
  component: StampThumbnail,
  parameters: { controls: { disable: true } },
  args: { stamp: LOADED },
  decorators: [
    (Story) => (
      <div style={{ width: "10rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StampThumbnail>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  decorators: [
    (Story) => (
      <div style={{ display: "flex", gap: "2rem", alignItems: "start" }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <section aria-label="Loaded" style={{ width: "10rem" }}>
        <StampThumbnail stamp={LOADED} />
      </section>
      <section aria-label="Picture failed" style={{ width: "10rem" }}>
        <StampThumbnail stamp={FAILED} />
      </section>
    </>
  ),
};

export const KeepsTheStampShapeWhenThePictureFails: Story = {
  tags: TEST_ONLY,
  args: { stamp: FAILED },
  play: async ({ canvasElement }) => {
    const thumbnail = canvasElement.querySelector<HTMLElement>("[data-status]")!;

    await waitFor(() => expect(thumbnail.dataset.status).toBe("failed"));

    const { width, height } = thumbnail.getBoundingClientRect();

    await expect(height).toBeCloseTo((width * 600) / 420, 0);
  },
};

export const KeepsTheStampShapeWhenThePictureFailsAtASmallSize: Story = {
  tags: TEST_ONLY,
  args: { stamp: FAILED },
  decorators: [
    (Story) => (
      <div style={{ width: "2.5rem" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const thumbnail = canvasElement.querySelector<HTMLElement>("[data-status]")!;

    await waitFor(() => expect(thumbnail.dataset.status).toBe("failed"));

    const { width, height } = thumbnail.getBoundingClientRect();

    await expect(height).toBeCloseTo((width * 600) / 420, 0);
  },
};
