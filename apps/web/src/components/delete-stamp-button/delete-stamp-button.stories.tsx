import type { DiaryEntry } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState, type ComponentProps } from "react";
import { expect, fn, screen } from "storybook/test";
import { diaryEntriesQuery } from "@/lib/diary/diary-queries";
import { createStoryQueryClient, withQueryClient } from "@/lib/story-query-client";
import type { StampDeletion } from "@/lib/stamps/use-stamp-deletion";
import { DeleteStampButton } from "./delete-stamp-button";

const STAMP_ID = "8f50a1c4-684b-49ad-8aaa-066898fa3ff2";

function createEntry(id: string): DiaryEntry {
  return {
    id,
    text: "Wore it to the sea.",
    photos: [],
    createdAt: "2026-10-01T12:00:00.000Z",
    updatedAt: "2026-10-01T12:00:00.000Z",
  };
}

const queryClient = createStoryQueryClient();

queryClient.setQueryData(diaryEntriesQuery(STAMP_ID).queryKey, {
  items: [
    createEntry("0b9f4a52-3c1e-4d2a-9f6b-7e8d1c2a3b4c"),
    createEntry("1c8e5b63-4d2f-4e3b-8a7c-6f9e2d3b4c5d"),
  ],
});

const IDLE: StampDeletion = {
  isLocked: false,
  isDeleting: false,
  error: null,
  deleteStamp: fn(),
  clearError: fn(),
};

function useFakeDeletion(outcome: "deleting" | "failed"): StampDeletion {
  const [state, setState] = useState<"idle" | "deleting" | "failed">("idle");

  return {
    isLocked: state === "deleting",
    isDeleting: state === "deleting",
    error: state === "failed" ? new Error("The network is down.") : null,
    deleteStamp: () => setState(outcome),
    clearError: () => setState("idle"),
  };
}

const meta = {
  component: DeleteStampButton,
  args: { id: STAMP_ID, deletion: IDLE, variant: "paper", placement: "bottom end" },
  parameters: {
    controls: { exclude: ["id", "deletion"] },
    a11y: { context: { exclude: ["[data-live-announcer]"] } },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: "1rem 1rem 16rem 16rem", background: "#f6c7dc" }}>
        <Story />
      </div>
    ),
    withQueryClient(queryClient),
  ],
} satisfies Meta<typeof DeleteStampButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const TEST_ONLY = ["!dev"];

const LOCKED: StampDeletion = { ...IDLE, isLocked: true };

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <DeleteStampButton {...args} variant="paper" />
      <DeleteStampButton {...args} variant="paper" deletion={LOCKED} />
      <DeleteStampButton {...args} variant="plain" />
      <DeleteStampButton {...args} variant="plain" deletion={LOCKED} />
    </div>
  ),
};

export const Confirm: Story = {
  tags: TEST_ONLY,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete stamp" }));

    const dialog = await screen.findByRole("dialog", { name: "Delete this stamp?" });
    await expect(dialog).toHaveTextContent("This also deletes its 2 diary entries.");
  },
};

function FakeDeletionButton({
  outcome,
  ...props
}: Omit<ComponentProps<typeof DeleteStampButton>, "deletion"> & {
  outcome: "deleting" | "failed";
}) {
  return <DeleteStampButton {...props} deletion={useFakeDeletion(outcome)} />;
}

export const Deleting: Story = {
  tags: TEST_ONLY,
  render: (args) => <FakeDeletionButton {...args} outcome="deleting" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete stamp" }));
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));

    await expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  },
};

export const DeleteFailed: Story = {
  tags: TEST_ONLY,
  render: (args) => <FakeDeletionButton {...args} outcome="failed" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete stamp" }));
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));

    await expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not delete this stamp. Please try again.",
    );
  },
};
