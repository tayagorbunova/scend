import type { Preview } from "@storybook/nextjs-vite";
import { googleSansFlex } from "../src/styles/fonts";
import "../src/styles/globals.css";

document.documentElement.classList.add(googleSansFlex.variable);

const preview: Preview = {
  parameters: {
    a11y: { test: "error" },
  },
};

export default preview;
