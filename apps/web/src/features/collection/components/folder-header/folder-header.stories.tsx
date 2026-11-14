import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { FolderHeader } from "./folder-header";

const ACTIONS = (
  <>
    <ButtonLink variant="quiet" href="/collection/folders/1/edit">
      Edit
    </ButtonLink>
    <Button variant="quiet">Delete</Button>
  </>
);

const QUESTION_ACTIONS = (
  <>
    <Button variant="quiet-danger">Delete</Button>
    <Button variant="quiet">Keep</Button>
  </>
);

const meta = {
  component: FolderHeader,
  args: { title: "Date night", total: 12, actions: ACTIONS },
  decorators: [
    (Story) => (
      <FocusAfterNavigationProvider>
        <div style={{ width: "32rem", maxWidth: "100%" }}>
          <Story />
        </div>
      </FocusAfterNavigationProvider>
    ),
  ],
} satisfies Meta<typeof FolderHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "3rem" }}>
      <FolderHeader title="Date night" total={12} actions={ACTIONS} />
      <FolderHeader title="Gifts" total={1} actions={ACTIONS} />
      <FolderHeader title="Drafts" total={3} />
      <FolderHeader
        title="Date night"
        total={12}
        question="Delete “Date night”? Its stamps stay in your collection."
        actions={QUESTION_ACTIONS}
      />
      <FolderHeader
        title="Everything I wear to the office in winter, and on weekends when it rains"
        total={9999}
        actions={ACTIONS}
      />
    </div>
  ),
};
