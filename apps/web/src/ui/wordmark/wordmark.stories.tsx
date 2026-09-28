import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Wordmark from "./wordmark";

const meta = {
  title: "UI/Wordmark",
  component: Wordmark,
  decorators: [
    (Story) => (
      <div style={{ width: "6.75rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Wordmark>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
