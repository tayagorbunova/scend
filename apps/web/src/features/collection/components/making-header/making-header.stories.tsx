import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import { MakingHeader } from "./making-header";

const meta = {
  component: MakingHeader,
  args: {
    nameRef: { current: null },
    name: "",
    color: "#ffffff",
    total: 0,
    isNew: true,
    note: null,
    leaveQuestion: null,
    isSaving: false,
    onNameChange: fn(),
    onColorChange: fn(),
    onFinish: fn(),
    onCancel: fn(),
    onDiscard: fn(),
    onKeepEditing: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ width: "32rem", maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MakingHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Picking: Story = {
  args: { name: "Date night", color: "#e0458b", total: 3 },
};

export const EmptyName: Story = {
  args: { note: { kind: "empty-name" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Folder name" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

export const NameInUse: Story = {
  args: { name: "date night", total: 1, note: { kind: "name-in-use", name: "Date night" } },
};

export const SaveFailed: Story = {
  args: {
    name: "Date night",
    total: 2,
    note: { kind: "save-failed", message: "Couldn't save the folder. Please try again." },
  },
};

export const Saving: Story = {
  args: { name: "Date night", total: 2, isSaving: true },
};

export const Editing: Story = {
  args: { name: "Summer", color: "#3b82f6", total: 12, isNew: false },
};

export const LongName: Story = {
  args: {
    name: "Everything I wear to the office in winter, and on weekends when it rains",
    total: 9999,
  },
};

export const LeaveQuestion: Story = {
  args: {
    name: "Summer evenings",
    isNew: false,
    leaveQuestion: "Discard your changes to “Summer”?",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Keep editing" })).toHaveFocus();
  },
};

export const EnterCreatesAndEscapeCancels: Story = {
  tags: TEST_ONLY,
  args: { name: "Date night" },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Folder name" }));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Escape}");

    await expect(args.onFinish).toHaveBeenCalledOnce();
    await expect(args.onCancel).toHaveBeenCalledOnce();
  },
};
