import { STAMP_HEIGHT, STAMP_WIDTH, type ExistingStamp, type StampDesign } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { DEFAULT_STAMP_EDGE, getStampOutlinePath } from "@/lib/stamp-outline";
import { ExistingStampPicture } from "./existing-stamp-picture";

const BROKEN_PICTURE_URL = "data:image/webp;base64,AAAA";

function drawStampPicture(design: ExistingStamp["design"]) {
  const texts = design.texts
    .map(
      (text) =>
        `<text x="${text.x}" y="${text.y + text.fontSize}" font-family="serif" font-size="${text.fontSize}" fill="${text.fill}">${text.text}</text>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}"><path d="${getStampOutlinePath(design.edge)}" fill="${design.backgroundColor}"/>${texts}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function createStamp(
  backgroundColor: string,
  status: ExistingStamp["status"] = "saved",
): ExistingStamp {
  const texts: StampDesign["texts"] = [
    {
      id: "brand",
      text: "Chanel",
      x: 32,
      y: 32,
      fontSize: 32,
      fill: "#ffffff",
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      zIndex: 0,
    },
  ];
  const design = { backgroundColor, edge: DEFAULT_STAMP_EDGE, frame: null, texts };

  return {
    id: "8f50a1c4-684b-49ad-8aaa-066898fa3ff2",
    status,
    thumbnailUrl: drawStampPicture(design),
    design,
  };
}

function withBrokenPicture(stamp: ExistingStamp): ExistingStamp {
  return { ...stamp, thumbnailUrl: BROKEN_PICTURE_URL };
}

const PINK = createStamp("#e0458b");

const STATES: { label: string; stamp: ExistingStamp }[] = [
  { label: "Saved", stamp: PINK },
  { label: "Draft", stamp: createStamp("#b85c1e", "draft") },
  { label: "Picture failed", stamp: withBrokenPicture(PINK) },
  { label: "Picture failed, draft", stamp: withBrokenPicture(createStamp("#b85c1e", "draft")) },
  { label: "Picture failed, pale stamp", stamp: withBrokenPicture(createStamp("#f3e6c0")) },
  { label: "Picture failed, near-black stamp", stamp: withBrokenPicture(createStamp("#2b2b2b")) },
];

const meta = {
  component: ExistingStampPicture,
  parameters: { controls: { disable: true } },
  args: { stamp: PINK },
  decorators: [
    (Story) => (
      <div style={{ background: "var(--color-surface)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ExistingStampPicture>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <ExistingStampPicture stamp={state.stamp} />
        </section>
      ))}
    </div>
  ),
};

export const SaysWhenThePictureFails: Story = {
  tags: TEST_ONLY,
  args: { stamp: withBrokenPicture(PINK) },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Picture didn't load")).toBeVisible();
  },
};
