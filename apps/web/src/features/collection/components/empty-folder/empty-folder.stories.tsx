import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { EmptyFolder } from "./empty-folder";

const meta = {
  component: EmptyFolder,
  args: { id: "0f1d2c3b-4a59-4687-f01d-000000000001", name: "Gifts" },
  decorators: [
    (Story) => (
      <div style={{ width: "32rem", maxWidth: "100%" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyFolder>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongName: Story = {
  args: { name: "Everything I wear to the office in winter, and on weekends when it rains" },
};
