import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef, type ComponentProps } from "react";
import { expect, fn, screen, within } from "storybook/test";
import { DiscardEntryPopover } from "./discard-entry-popover";

type PopoverStoryProps = Omit<ComponentProps<typeof DiscardEntryPopover>, "triggerRef">;

function AnchoredPopover(props: PopoverStoryProps) {
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <div style={{ minHeight: "14rem" }}>
      <div ref={anchorRef} style={{ padding: "1rem", background: "var(--color-surface-raised)" }}>
        Half-written thought
      </div>
      <DiscardEntryPopover {...props} triggerRef={anchorRef} />
    </div>
  );
}

const meta = {
  component: AnchoredPopover,
  parameters: { controls: { disable: true } },
  args: { isOpen: true, draftKind: "new", onKeep: fn(), onDiscard: fn() },
} satisfies Meta<typeof AnchoredPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

export const Playground: Story = {
  play: async () => {
    await expect(
      await screen.findByRole("dialog", { name: "Discard this entry?" }),
    ).toHaveTextContent("You haven't posted it yet.");
  },
};

export const Edit: Story = {
  tags: TEST_ONLY,
  args: { draftKind: "edit" },
  play: async () => {
    const dialog = await screen.findByRole("dialog", { name: "Discard your changes?" });

    await expect(dialog).toHaveTextContent("Your changes to this entry aren't saved.");
    await expect(within(dialog).getByRole("button", { name: "Keep editing" })).toBeVisible();
  },
};
