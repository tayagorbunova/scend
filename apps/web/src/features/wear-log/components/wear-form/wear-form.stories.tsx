import type { Stamp, WriteWearRequest } from "@scend/contracts";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import { createStoryStamp, STORY_STAMPS } from "@/lib/story-stamps";
import type { WearFormWrite } from "../../types/wear-form-write";
import { WearForm } from "./wear-form";

const MORE_STAMPS = Array.from({ length: 16 }, (_, index) =>
  createStoryStamp(30 + index, `Layer ${index + 1}`, "Atelier Cologne", "#5f8f5b"),
);

const LONG_NAME = createStoryStamp(
  50,
  "Mademoiselle Intense Extraordinaire Absolue Édition Limitée No. 22",
  "Chanel",
  "#c8344a",
);

const OTHER_SCRIPT = createStoryStamp(51, "ジャドール ロール・オン", "ディオール", "#e39a1c");

const STAMPS: Stamp[] = [...STORY_STAMPS, ...MORE_STAMPS, LONG_NAME, OTHER_SCRIPT];

const [COCO, BLEU, , WOOD] = STORY_STAMPS;

const EMPTY_DRAFT: WriteWearRequest = {
  wornOn: "2026-11-11",
  stampIds: [],
  occasions: [],
  moods: [],
  weather: [],
  temperatures: [],
  timesOfDay: [],
  note: "",
};

const FILLED_DRAFT: WriteWearRequest = {
  ...EMPTY_DRAFT,
  stampIds: [BLEU.id, WOOD.id],
  timesOfDay: ["evening"],
  occasions: ["date"],
  moods: ["romantic", "confident"],
  weather: ["rainy"],
  note: "Smelled even better in the rain.",
};

const STRESS_DRAFT: WriteWearRequest = {
  wornOn: "2009-02-28",
  stampIds: [LONG_NAME.id, OTHER_SCRIPT.id, ...STAMPS.slice(0, 18).map((stamp) => stamp.id)],
  timesOfDay: ["morning", "afternoon", "evening", "night"],
  occasions: [
    "at-home",
    "casual",
    "work",
    "date",
    "night-out",
    "special-occasion",
    "travel",
    "sport",
  ],
  moods: ["happy", "calm", "pensive", "sad", "energetic", "tired", "confident", "romantic"],
  weather: ["sunny", "cloudy", "rainy", "snowy", "windy", "foggy", "humid"],
  temperatures: ["freezing", "cold", "cool", "mild", "warm", "hot"],
  note: `${"Donaudampfschifffahrtsgesellschaftskapitänsmütze, 雨の日にちょうどいい香り 🌧️ ".repeat(12)}`,
};

const meta = {
  component: WearForm,
  parameters: { controls: { disable: true } },
  args: {
    mode: { kind: "new" },
    initialDraft: EMPTY_DRAFT,
    stamps: STAMPS,
    recentStampIds: [COCO.id, BLEU.id, WOOD.id],
    hasHints: false,
    write: { status: "idle" },
    returnHref: "/history",
    onSave: fn(),
    onLeave: fn(),
  },
  decorators: [
    (Story) => (
      <LeaveGuardProvider>
        <div style={{ maxWidth: "32rem", background: "var(--color-surface)" }}>
          <Story />
        </div>
      </LeaveGuardProvider>
    ),
  ],
} satisfies Meta<typeof WearForm>;

export default meta;

type Story = StoryObj<typeof meta>;

const EDIT_MODE = { kind: "edit", onDelete: fn() } as const;

export const FirstWear: Story = {
  args: { hasHints: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "New wear" })).toHaveFocus();
  },
};

export const Empty: Story = {};

export const Picking: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Pick a fragrance" }));
    await waitFor(() =>
      expect(canvas.getByRole("searchbox", { name: "Search your collection" })).toHaveFocus(),
    );
  },
};

export const DoneReturnsToSlot: Story = {
  tags: ["!dev"],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Pick a fragrance" }));
    await userEvent.click(canvas.getByRole("button", { name: /Coco Mademoiselle/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Done" }));
    await expect(
      canvas.getByRole("button", { name: "Fragrance: Coco Mademoiselle. Change" }),
    ).toHaveFocus();
  },
};

export const Calendar: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Date: Wed 11 Nov/ }));
  },
};

export const Filled: Story = {
  args: { initialDraft: FILLED_DRAFT },
};

export const ManyLayered: Story = {
  args: {
    initialDraft: { ...FILLED_DRAFT, stampIds: STAMPS.slice(0, 20).map((stamp) => stamp.id) },
  },
};

export const Saving: Story = {
  args: { initialDraft: FILLED_DRAFT, write: { status: "pending", kind: "save" } },
};

export const SaveFailed: Story = {
  args: {
    initialDraft: FILLED_DRAFT,
    write: {
      status: "error",
      kind: "save",
      message: "Couldn't save this wear. Check your connection and try again.",
    },
  },
};

export const LeavePrompt: Story = {
  args: { initialDraft: FILLED_DRAFT },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Sunny/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
  },
};

export const Editing: Story = {
  args: { mode: EDIT_MODE, initialDraft: FILLED_DRAFT },
};

export const DeleteConfirm: Story = {
  args: { mode: EDIT_MODE, initialDraft: FILLED_DRAFT },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Delete" }));
  },
};

function DeleteFails({ outcome }: { outcome: WearFormWrite }) {
  const [write, setWrite] = useState<WearFormWrite>({ status: "idle" });

  return (
    <WearForm
      {...meta.args}
      mode={{ kind: "edit", onDelete: () => setWrite(outcome) }}
      initialDraft={FILLED_DRAFT}
      write={write}
    />
  );
}

const confirmDelete: Story["play"] = async ({ canvas, canvasElement, userEvent }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Delete" }));

  const dialog = await within(canvasElement.ownerDocument.body).findByRole("dialog");

  await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
};

export const Deleting: Story = {
  args: {
    mode: EDIT_MODE,
    initialDraft: FILLED_DRAFT,
    write: { status: "pending", kind: "delete" },
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole("dialog", {
        name: "Delete this wear?",
      }),
    ).toBeVisible();
  },
};

export const DeleteFailed: Story = {
  render: () => (
    <DeleteFails
      outcome={{
        status: "error",
        kind: "delete",
        message: "Couldn't delete this wear. Try again.",
      }}
    />
  ),
  play: async (context) => {
    await confirmDelete(context);
    await expect(
      within(context.canvasElement.ownerDocument.body).getByText(
        "Couldn't delete this wear. Try again.",
      ),
    ).toBeVisible();
  },
};

export const Stress: Story = {
  args: { mode: EDIT_MODE, initialDraft: STRESS_DRAFT },
  decorators: [
    (Story) => (
      <div style={{ width: "min(100%, 20rem)" }}>
        <Story />
      </div>
    ),
  ],
};

export const StressSearch: Story = {
  args: { initialDraft: STRESS_DRAFT },
  decorators: Stress.decorators,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Fragrance:/ }));
    await userEvent.type(
      canvas.getByRole("searchbox"),
      "Mademoiselle Intense Extraordinaire Absolue Édition Limitée",
    );
  },
};
