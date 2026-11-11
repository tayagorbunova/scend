import type { Stamp } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { createStoryStamp, STORY_STAMPS } from "../../helpers/story-wears";
import { FragrancePicker } from "./fragrance-picker";

const MORE_STAMPS = [
  ["Terre d'Hermès", "Hermès", "#b5651d"],
  ["Chloé Eau de Parfum", "Chloé", "#e8c4b8"],
  ["Black Opium", "Yves Saint Laurent", "#2a1a2e"],
  ["Flowerbomb", "Viktor&Rolf", "#f08cb4"],
  ["Aventus", "Creed", "#2f4f4f"],
  ["Light Blue", "Dolce&Gabbana", "#7fb7e6"],
  ["Rouge Hermès", "Hermès", "#a01c2c"],
  ["Le Labo Another 13", "Le Labo", "#d9d4c7"],
  ["Mojave Ghost", "Byredo", "#c9b79c"],
  ["Gypsy Water", "Byredo", "#8a9a5b"],
  ["Tobacco Vanille", "Tom Ford", "#6b3e26"],
  ["Lost Cherry", "Tom Ford", "#8b0a1a"],
  ["Philosykos", "Diptyque", "#4b6f44"],
  ["Do Son", "Diptyque", "#f2f2f2"],
  ["Molecule 01", "Escentric Molecules", "#ececec"],
  ["Jazz Club", "Maison Margiela", "#5a3a22"],
  ["Lazy Sunday Morning", "Maison Margiela", "#f4efe6"],
  ["Mon Guerlain", "Guerlain", "#c69c6d"],
] as const;

const STAMPS = [
  ...STORY_STAMPS,
  ...MORE_STAMPS.map(([name, brand, colour], index) =>
    createStoryStamp(20 + index, name, brand, colour),
  ),
];

const RECENT_IDS = STAMPS.slice(0, 12).map((stamp) => stamp.id);

const LONG_NAMES = [
  createStoryStamp(
    40,
    "Mademoiselle Intense Extraordinaire Absolue Édition Limitée No. 22",
    "Chanel",
    "#c8344a",
  ),
  createStoryStamp(41, "ジャドール ロール・オン", "ディオール", "#e39a1c"),
  createStoryStamp(42, "عود ملكي 🌹", "Arabian Oud", "#3a2422"),
  createStoryStamp(43, "Oud", "Le Labo", "#6b3e26"),
];

const meta = {
  component: FragrancePicker,
  parameters: { controls: { disable: true } },
  args: {
    stamps: STAMPS,
    recentStampIds: RECENT_IDS,
    selectedIds: [],
    onToggle: fn(),
    onDone: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "26rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [selectedIds, setSelectedIds] = useState(args.selectedIds);

    function toggle(stampId: Stamp["id"]) {
      setSelectedIds((ids) =>
        ids.includes(stampId) ? ids.filter((id) => id !== stampId) : [...ids, stampId],
      );
      args.onToggle(stampId);
    }

    return <FragrancePicker {...args} selectedIds={selectedIds} onToggle={toggle} />;
  },
} satisfies Meta<typeof FragrancePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Recent: Story = {
  args: { selectedIds: [RECENT_IDS[1] ?? "", RECENT_IDS[4] ?? ""] },
};

export const Results: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "hermes");
  },
};

export const NoResults: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("searchbox"), "patchouli rose");
  },
};

export const FirstWear: Story = {
  args: { recentStampIds: [] },
};

export const NoStamps: Story = {
  args: { stamps: [], recentStampIds: [] },
};

export const LimitReached: Story = {
  args: { selectedIds: STAMPS.slice(4, 24).map((stamp) => stamp.id) },
};

export const Stress: Story = {
  args: {
    stamps: [...LONG_NAMES, ...STAMPS],
    recentStampIds: [...LONG_NAMES.map((stamp) => stamp.id), ...RECENT_IDS].slice(0, 12),
    selectedIds: [LONG_NAMES[0]?.id ?? ""],
  },
  decorators: [
    (Story) => (
      <div style={{ width: "min(100%, 18rem)" }}>
        <Story />
      </div>
    ),
  ],
};
