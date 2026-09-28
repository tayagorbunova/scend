import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef } from "react";
import Button from "../button/button";
import IconButton from "../icon-button/icon-button";
import Popover from "./popover";

const meta = {
  title: "UI/Popover",
  component: Popover,
  args: {
    open: true,
    title: "You have unsaved changes",
    placement: "left bottom",
    triggerRef: { current: null },
    onClose: () => {},
    children: <p>Save them before you leave this stamp?</p>,
    actions: (
      <>
        <Button variant="secondary">Discard</Button>
        <Button>Save as draft</Button>
      </>
    ),
  },
  render: function Render(args) {
    const triggerRef = useRef<HTMLButtonElement>(null);

    return (
      <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: "12rem" }}>
        <IconButton ref={triggerRef} variant="brand" label="Save">
          ✓
        </IconButton>
        <Popover {...args} triggerRef={triggerRef} />
      </div>
    );
  },
} satisfies Meta<typeof Popover>;

export default meta;

export const Open: StoryObj<typeof meta> = {};
