import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { NewFolderLink } from "./new-folder-link";

const meta = {
  component: NewFolderLink,
  decorators: [
    (Story) => (
      <FocusAfterNavigationProvider>
        <div style={{ width: "9rem" }}>
          <Story />
        </div>
      </FocusAfterNavigationProvider>
    ),
  ],
} satisfies Meta<typeof NewFolderLink>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Hovered: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("link"));
  },
};

export const FocusVisible: Story = {
  tags: TEST_ONLY,
  play: async ({ userEvent }) => {
    await userEvent.tab();
  },
};
