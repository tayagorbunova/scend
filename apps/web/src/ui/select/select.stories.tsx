import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Select from "./select";

const meta = {
  title: "UI/Select",
  component: Select,
  args: {
    label: "Selected object",
    items: [
      { id: "none", label: "None" },
      { id: "image", label: "Bottle" },
      { id: "brand", label: "Jo Malone" },
    ],
    selectedKey: "image",
    onSelectionChange: () => {},
  },
} satisfies Meta<typeof Select>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
