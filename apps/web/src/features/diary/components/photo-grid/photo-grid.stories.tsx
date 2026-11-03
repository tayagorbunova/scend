import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { createStoryPhoto, createStoryPhotos } from "../../helpers/story-photos";
import { PhotoGrid } from "./photo-grid";

const TALL = createStoryPhoto(20, 600, 1800);
const PANORAMA = createStoryPhoto(21, 2400, 600);

const STATES = [
  { label: "One photo", photos: createStoryPhotos(1) },
  { label: "Two photos", photos: createStoryPhotos(2) },
  { label: "Three photos", photos: createStoryPhotos(3) },
  { label: "Four photos", photos: createStoryPhotos(4) },
  { label: "Seven photos", photos: createStoryPhotos(7) },
  { label: "Twelve photos", photos: createStoryPhotos(12) },
  {
    label: "Tall next to a panorama",
    photos: [TALL, PANORAMA, { ...TALL, id: `${TALL.id.slice(0, -1)}9` }],
  },
  {
    label: "A photo that didn't load",
    photos: [
      createStoryPhoto(0, 1200, 900),
      { ...createStoryPhoto(1, 1200, 900), url: "data:image/webp;base64,AAAA" },
    ],
  },
];

const meta = {
  component: PhotoGrid,
  parameters: { controls: { disable: true } },
  args: { photos: createStoryPhotos(3) },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "48rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhotoGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "2rem" }}>
      {STATES.map((state) => (
        <section key={state.label} aria-label={state.label}>
          <PhotoGrid photos={state.photos} />
        </section>
      ))}
      <section aria-label="Narrowest width" style={{ width: "min(100%, 17rem)" }}>
        <PhotoGrid photos={createStoryPhotos(5)} />
      </section>
    </div>
  ),
};
