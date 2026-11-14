import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FolderNotFound } from "./folder-not-found";

const meta = {
  component: FolderNotFound,
  decorators: [
    (Story) => (
      <div style={{ width: "32rem", maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FolderNotFound>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
