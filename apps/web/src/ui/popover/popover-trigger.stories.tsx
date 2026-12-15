import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen } from "storybook/test";
import { IconButton } from "../icon-button";
import { EdgeIcon, EffectIcon, PlusIcon } from "../icons";
import { PopoverHeader, PopoverTrigger } from "./popover-trigger";

const meta = {
  component: PopoverTrigger,
  parameters: {
    controls: { exclude: ["trigger", "titleAction", "children", "placement", "triggerRef"] },
  },
  args: {
    title: "Effects",
    trigger: (
      <IconButton variant="ghost" label="Effects">
        <EffectIcon />
      </IconButton>
    ),
    children: <p>Popover content</p>,
  },
} satisfies Meta<typeof PopoverTrigger>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Open: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

export const WithTitleAction: Story = {
  tags: TEST_ONLY,
  args: {
    title: "Images",
    titleAction: (
      <IconButton label="Add image" size="sm">
        <PlusIcon />
      </IconButton>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};

const nonModalPair: Story["render"] = (args) => (
  <>
    <p>Stamp</p>
    <PopoverTrigger {...args} isNonModal />
    <PopoverTrigger
      {...args}
      isNonModal
      title="Edge"
      trigger={
        <IconButton variant="ghost" label="Edge">
          <EdgeIcon />
        </IconButton>
      }
    >
      <p>Edge content</p>
    </PopoverTrigger>
  </>
);

export const NonModalSwitchesInOneClick: Story = {
  tags: TEST_ONLY,
  render: nonModalPair,
  play: async ({ canvas, userEvent }) => {
    const edgeButton = canvas.getByRole("button", { name: "Edge" });

    await userEvent.click(canvas.getByRole("button", { name: "Effects" }));

    const edgeCenter = edgeButton.getBoundingClientRect();
    const shownAtEdge = document.elementFromPoint(
      edgeCenter.x + edgeCenter.width / 2,
      edgeCenter.y + edgeCenter.height / 2,
    );

    await expect(edgeButton.contains(shownAtEdge)).toBe(true);

    await userEvent.click(edgeButton);

    await expect(screen.getByRole("dialog", { name: "Edge" })).toBeInTheDocument();
    await expect(screen.queryByRole("dialog", { name: "Effects" })).not.toBeInTheDocument();
  },
};

export const NonModalClosesOnItsTrigger: Story = {
  tags: TEST_ONLY,
  render: nonModalPair,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Effects" }));
    await userEvent.click(canvas.getByRole("button", { name: "Effects" }));

    await expect(screen.queryByRole("dialog", { name: "Effects" })).not.toBeInTheDocument();
  },
};

export const NonModalClosesOnPressOutside: Story = {
  tags: TEST_ONLY,
  render: nonModalPair,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Effects" }));
    await userEvent.click(canvas.getByText("Stamp"));

    await expect(screen.queryByRole("dialog", { name: "Effects" })).not.toBeInTheDocument();
  },
};

export const HeaderInContent: Story = {
  name: "Content draws its own header, which names the popover",
  tags: TEST_ONLY,
  args: {
    title: undefined,
    isFullBleed: true,
    children: (
      <>
        <PopoverHeader
          title="Text"
          action={
            <IconButton label="Add text" variant="ghost" size="sm" iconSize="lg">
              <PlusIcon />
            </IconButton>
          }
        />
        <p style={{ margin: 0, padding: "0 0.75rem 1rem" }}>Content that owns the header</p>
      </>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));

    await expect(await screen.findByRole("dialog", { name: "Text" })).toBeVisible();
  },
};

export const FullBleed: Story = {
  tags: TEST_ONLY,
  args: {
    title: "Layers",
    isFullBleed: true,
    children: (
      <p style={{ margin: 0, padding: "0.5rem 0.75rem", background: "#f3ecef" }}>
        Content that reaches the sides and the bottom
      </p>
    ),
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
  },
};
