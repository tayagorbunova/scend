import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Logo from "./logo";

const meta = {
  title: "UI/Logo",
  component: Logo,
} satisfies Meta<typeof Logo>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
