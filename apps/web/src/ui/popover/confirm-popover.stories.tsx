import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef, useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { Button } from "../button";
import { ConfirmPopover } from "./confirm-popover";

const meta = {
  component: ConfirmPopover,
  parameters: {
    controls: { exclude: ["isOpen", "actions", "placement", "triggerRef", "onOpenChange"] },
  },
  args: {
    triggerRef: { current: null },
    isOpen: true,
    title: "Delete this stamp?",
    actions: null,
    onOpenChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ display: "grid", placeItems: "center", minHeight: "16rem" }}>
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [isOpen, setIsOpen] = useState(args.isOpen);

    return (
      <>
        <button ref={triggerRef} type="button" onClick={() => setIsOpen(true)}>
          Delete stamp
        </button>
        <ConfirmPopover
          {...args}
          triggerRef={triggerRef}
          isOpen={isOpen}
          actions={
            <>
              <Button variant="secondary" onPress={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onPress={() => setIsOpen(false)}>Delete</Button>
            </>
          }
          onOpenChange={setIsOpen}
        >
          <p>This can&apos;t be undone.</p>
        </ConfirmPopover>
      </>
    );
  },
} satisfies Meta<typeof ConfirmPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {};

export const Closed: Story = {
  tags: TEST_ONLY,
  args: { isOpen: false },
};

export const ClosedWithEscape: Story = {
  tags: TEST_ONLY,
  args: { isOpen: false },
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole("button", { name: "Delete stamp" });

    await userEvent.click(opener);
    await userEvent.keyboard("{Escape}");

    await waitFor(() => expect(opener).toHaveFocus());
  },
};
