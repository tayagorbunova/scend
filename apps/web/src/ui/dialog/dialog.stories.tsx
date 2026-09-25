import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Button from "../button/button";
import Dialog from "./dialog";

const meta = {
  title: "UI/Dialog",
  component: Dialog,
  args: {
    open: true,
    title: "Delete this stamp?",
    onClose: () => {},
    children: <p>This can&apos;t be undone.</p>,
    actions: (
      <>
        <Button variant="secondary">Cancel</Button>
        <Button variant="danger">Delete</Button>
      </>
    ),
  },
} satisfies Meta<typeof Dialog>;

export default meta;

export const Open: StoryObj<typeof meta> = {};
