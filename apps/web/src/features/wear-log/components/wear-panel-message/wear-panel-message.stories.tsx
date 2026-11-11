import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelMessage } from "./wear-panel-message";

const meta = {
  component: WearPanelMessage,
  parameters: { controls: { disable: true } },
  args: {
    title: "This wear isn't in your History.",
    text: "It may have been deleted in another tab.",
    action: <ButtonLink href="/history">Back to History</ButtonLink>,
  },
  decorators: [
    (Story) => (
      <section
        aria-labelledby="message-title"
        style={{ maxWidth: "32rem", background: "var(--color-surface)" }}
      >
        <WearPanelHeader headingId="message-title" title="Edit wear" onClose={fn()} />
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof WearPanelMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotFound: Story = {};

export const LoadFailed: Story = {
  args: {
    title: "Couldn't load this wear.",
    text: "Check your connection and try again.",
    action: <Button onPress={fn()}>Try again</Button>,
  },
};
