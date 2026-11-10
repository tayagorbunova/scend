import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { createStoryEntry, createStoryPhotos } from "../../helpers/story-photos";
import { DiaryEntries } from "./diary-entries";

const ENTRIES = [
  createStoryEntry(0, "Second day in a row. It lasts much longer on my scarf than on skin."),
  createStoryEntry(1, "Lisbon, four days.", createStoryPhotos(4)),
  createStoryEntry(2, "", createStoryPhotos(1)),
];

function renderEntry(entry: (typeof ENTRIES)[number]) {
  return <p>{entry.text || `${entry.photos.length} photo`}</p>;
}

const meta = {
  component: DiaryEntries,
  parameters: { controls: { disable: true } },
  args: { status: "success", entries: ENTRIES, onRetry: fn(), editing: null, renderEntry },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "48rem", background: "var(--color-surface)", padding: "1rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DiaryEntries>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "2rem" }}>
      <section aria-label="Loading">
        <DiaryEntries {...args} status="pending" />
      </section>
      <section aria-label="Load failed">
        <DiaryEntries {...args} status="error" />
      </section>
      <section aria-label="Empty">
        <DiaryEntries {...args} entries={[]} />
      </section>
      <section aria-label="One entry">
        <DiaryEntries {...args} entries={ENTRIES.slice(0, 1)} />
      </section>
      <section aria-label="Several entries">
        <DiaryEntries {...args} />
      </section>
      <section aria-label="Editing an entry">
        <DiaryEntries {...args} editing={{ id: ENTRIES[0]!.id, isOpen: true }} />
      </section>
      <section aria-label="Editing the last entry">
        <DiaryEntries {...args} editing={{ id: ENTRIES.at(-1)!.id, isOpen: true }} />
      </section>
    </div>
  ),
};
