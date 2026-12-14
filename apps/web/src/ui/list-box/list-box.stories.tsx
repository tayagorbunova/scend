import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import { EvenFrameIcon, TextIcon } from "../icons";
import { ListBox, type ListBoxOption } from "./list-box";

const BROKEN_IMAGE_URL = "/missing-layer-thumbnail.webp";

function drawBottle(colour: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 40"><rect x="7" y="0" width="6" height="8" fill="#3b3b3b"/><rect x="2" y="8" width="16" height="32" rx="3" fill="${colour}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function text(id: string, label: string): ListBoxOption {
  return { id, label, lead: { kind: "icon", icon: <TextIcon /> } };
}

function image(id: string, label: string, src = drawBottle("#c9a54a")): ListBoxOption {
  return { id, label, lead: { kind: "image", src } };
}

const LAYERS = [
  text("date", "Oct 22, 2026"),
  text("name", "Coco Mademoiselle"),
  text("brand", "Chanel"),
  { id: "frame", label: "Even frame", lead: { kind: "icon", icon: <EvenFrameIcon /> } },
  image("photo", "Image 1"),
] satisfies ListBoxOption[];

const STRESS = [
  text("long-word", "Eaudeparfumintenseextraitdeparfumconcentrébyhouseoflongnames"),
  text("long-sentence", "A very long note about the evening I first wore this, by the river"),
  text("emoji", "🌸 Fleurs 🌙 de nuit ✨"),
  text("arabic", "عطر الورد الدمشقي"),
  text("japanese", "桜の香り、春の夜"),
  text("number", "No. 1,234,567,890"),
  text("letter", "I"),
  image("missing", "Image 2", BROKEN_IMAGE_URL),
  ...Array.from({ length: 12 }, (_, index) => text(`more-${index}`, `Text ${index + 1}`)),
] satisfies ListBoxOption[];

const meta = {
  component: ListBox,
  args: {
    label: "Stamp layers",
    items: LAYERS,
    selectedId: "brand",
    onSelect: fn(),
    onMove: fn(),
  },
  argTypes: {
    selectedId: { control: "inline-radio", options: LAYERS.map((layer) => layer.id) },
  },
} satisfies Meta<typeof ListBox>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 17rem))", gap: "1rem" }}
    >
      <ListBox {...args} label="Selected" />
      <ListBox {...args} label="Nothing selected" selectedId={null} />
      <ListBox {...args} label="One layer" items={[image("photo", "Image 1")]} selectedId={null} />
      <ListBox
        {...args}
        label="Image failed"
        items={[text("brand", "Chanel"), image("missing", "Image 1", BROKEN_IMAGE_URL)]}
        selectedId="missing"
      />
    </div>
  ),
};

export const Stress: Story = {
  args: { items: STRESS, selectedId: "long-sentence" },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("option", { name: "Image 1" }));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("option", { name: "Image 1" }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.keyboard("{ArrowDown}");

    await expect(canvas.getByRole("option", { name: "Even frame" })).toHaveFocus();
  },
};

export const KeyboardMove: Story = {
  tags: TEST_ONLY,
  play: async ({ args, canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByRole("option", { name: "Chanel" })).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("option", { name: "Insert between Chanel and Even frame" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(
        canvas.getByRole("option", { name: "Insert between Even frame and Image 1" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");

    await expect(args.onMove).toHaveBeenCalledWith("brand", "photo", "before");
  },
};

export const Dragging: Story = {
  tags: TEST_ONLY,
  parameters: {
    a11y: { context: { exclude: ["[data-dragging]"] } },
  },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(canvas.getByRole("option", { name: "Chanel" })).toHaveFocus());

    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("option", { name: "Insert between Chanel and Even frame" }),
      ).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");

    await waitFor(() =>
      expect(
        canvas.getByRole("option", { name: "Insert between Even frame and Image 1" }),
      ).toHaveFocus(),
    );
  },
};
