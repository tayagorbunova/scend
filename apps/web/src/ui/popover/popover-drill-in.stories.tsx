import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, screen, waitFor, within } from "storybook/test";
import { IconButton } from "../icon-button";
import { BorderIcon } from "../icons";
import { PopoverDrillIn } from "./popover-drill-in";
import { PopoverTrigger } from "./popover-trigger";

const meta = {
  component: PopoverDrillIn,
  parameters: { controls: { exclude: ["children", "detail"] } },
  args: {
    title: "Border",
    detailTitle: "Color",
    detail: <p>The color picker goes here.</p>,
    children: (detailPage) => (
      <button ref={detailPage.ref} type="button" onClick={detailPage.open}>
        Color
      </button>
    ),
  },
  render: (args) => (
    <PopoverTrigger
      trigger={
        <IconButton variant="ghost" label="Border">
          <BorderIcon />
        </IconButton>
      }
    >
      <PopoverDrillIn {...args} />
    </PopoverTrigger>
  ),
} satisfies Meta<typeof PopoverDrillIn>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Main: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Border" }));

    await expect(screen.getByRole("dialog", { name: "Border" })).toBeInTheDocument();
  },
};

export const Detail: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Border" }));
    await userEvent.click(screen.getByRole("button", { name: "Color" }));

    await expect(screen.getByRole("dialog", { name: "Border Color" })).toBeInTheDocument();
  },
};

export const FocusMovesWithThePage: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Border" }));

    const dialog = within(screen.getByRole("dialog"));

    await userEvent.click(dialog.getByRole("button", { name: "Color" }));
    await waitFor(() => expect(dialog.getByRole("button", { name: "Border" })).toHaveFocus());

    await userEvent.click(dialog.getByRole("button", { name: "Border" }));
    await waitFor(() => expect(dialog.getByRole("button", { name: "Color" })).toHaveFocus());
  },
};
