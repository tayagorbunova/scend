import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp, type StampDesign } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ComponentProps } from "react";
import { expect } from "storybook/test";
import { DEFAULT_STAMP_EDGE, getStampOutlinePath } from "@/lib/stamp-outline";
import { withQueryClient } from "@/lib/story-query-client";
import { FragranceCard } from "./fragrance-card";

type CardStamp = ComponentProps<typeof FragranceCard>["stamp"];

function drawStampPicture(design: StampDesign) {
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
  name: string,
  brandName: string,
  concentration: Stamp["fragrance"]["concentration"],
  backgroundColor: string,
): CardStamp {
  const design: StampDesign = {
    backgroundColor,
    noise: 0,
    edge: DEFAULT_STAMP_EDGE,
    frame: null,
    photoPlacements: [],
    texts: [
      {
        id: "brand",
        text: brandName,
        x: 32,
        y: 32,
        fontSize: 32,
        fill: "#ffffff",
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        zIndex: 0,
      },
      {
        id: "fragrance",
        text: name,
        x: 32,
        y: 75,
        fontSize: 24,
        fill: "#ffffff",
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        zIndex: 1,
      },
    ],
  };

  return {
    id: "8f50a1c4-684b-49ad-8aaa-066898fa3ff2",
    design,
    thumbnailUrl: drawStampPicture(design),
    fragrance: {
      id: "5b0e8f0a-8f6c-4f0e-9a3c-2d6f4f1b7c11",
      name,
      concentration,
      brand: { id: "0f1d2c3b-4a59-4687-9b3c-1d2e3f4a5b6c", name: brandName },
      isPrivate: false,
    },
  };
}

const COCO = createStamp("Coco Mademoiselle", "Chanel", "eau_de_parfum", "#e0458b");

const STATES: { label: string; stamp: CardStamp; width?: string }[] = [
  { label: "Default", stamp: COCO },
  { label: "White stamp", stamp: createStamp("Blanche", "Byredo", "eau_de_parfum", "#ffffff") },
  { label: "Cream stamp", stamp: createStamp("Gypsy Water", "Byredo", "eau_de_parfum", "#f3ead8") },
  {
    label: "Pale pink stamp",
    stamp: createStamp("Delina", "Parfums de Marly", "eau_de_parfum", "#f4d6e1"),
  },
  {
    label: "Pink stamp just under light",
    stamp: createStamp("Rose Prick", "Tom Ford", "eau_de_parfum", "#e9a5bd"),
  },
  { label: "Navy stamp", stamp: createStamp("Sauvage", "Dior", "eau_de_toilette", "#2e3d78") },
  {
    label: "No concentration",
    stamp: createStamp("Wood Sage & Sea Salt", "Jo Malone London", "unknown", "#5f8f5b"),
  },
  { label: "Picture failed", stamp: { ...COCO, thumbnailUrl: "data:image/webp;base64,AAAA" } },
  {
    label: "Very long text",
    stamp: createStamp(
      "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026",
      "Maison Francis Kurkdjian Paris Collection Privée",
      "parfum",
      "#c8344a",
    ),
  },
  { label: "Very short text", stamp: createStamp("X", "Ô", "unknown", "#2a2a2e") },
  {
    label: "Other scripts and emoji",
    stamp: createStamp("Ночь в Париже 🌙", "東京の香り", "eau_de_toilette", "#3a5ba8"),
  },
  { label: "Phone width", stamp: COCO, width: "21.375rem" },
  { label: "Narrowest width", stamp: COCO, width: "17rem" },
];

const meta = {
  component: FragranceCard,
  parameters: { controls: { disable: true } },
  args: { stamp: COCO },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "51rem", background: "var(--color-surface)" }}>
        <Story />
      </div>
    ),
    withQueryClient(),
  ],
} satisfies Meta<typeof FragranceCard>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label} style={{ width: state.width }}>
          <FragranceCard stamp={state.stamp} />
        </section>
      ))}
    </div>
  ),
};

export const TabReachesBackFirst: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("heading", { name: "Coco Mademoiselle" })).toHaveFocus();

    await userEvent.tab();

    await expect(canvas.getByRole("link", { name: "Back to collection" })).toHaveFocus();
  },
};
