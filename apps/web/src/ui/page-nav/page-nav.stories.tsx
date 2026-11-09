import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { PageNav } from "./page-nav";

const PAGES = [
  { id: "history", label: "History", href: "/history" },
  { id: "collection", label: "Collection", href: "/collection" },
  { id: "account", label: "Account", href: "/account" },
];

const STRESS_PAGES = [
  { id: "long", label: "Everything I have ever worn, sampled or wanted to try", href: "/history" },
  { id: "unbroken", label: "Eaudeparfumintenseextraitconcentrée", href: "/history" },
  { id: "short", label: "Я", href: "/account" },
  { id: "cyrillic", label: "Избранные ароматы", href: "/account" },
  { id: "japanese", label: "コレクション", href: "/account" },
  { id: "emoji", label: "🌸 Favourites", href: "/account" },
  { id: "number", label: "Samples (12,480)", href: "/account" },
];

const meta = {
  component: PageNav,
  args: {
    label: "Pages",
    pages: PAGES,
    currentId: "collection",
  },
  argTypes: {
    currentId: { control: "inline-radio", options: PAGES.map((page) => page.id) },
  },
} satisfies Meta<typeof PageNav>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Collection" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "History" })).toHaveAttribute(
      "aria-current",
      "false",
    );
  },
};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, max-content)", gap: "3rem" }}>
      <PageNav label="First page current" pages={PAGES} currentId="history" />
      <PageNav label="Last page current" pages={PAGES} currentId="account" />
      <div style={{ width: "20rem" }}>
        <PageNav label="Long and other-script labels" pages={STRESS_PAGES} currentId="long" />
      </div>
    </div>
  ),
};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link", { name: "History" }));
  },
};

export const Pressed: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: canvas.getByRole("link", { name: "History" }),
    });
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
