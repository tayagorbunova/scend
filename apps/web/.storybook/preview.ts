import type { Preview } from "@storybook/nextjs-vite";
import { geistMono, googleSansFlex } from "../src/styles/fonts";
import "../src/styles/globals.css";

document.documentElement.classList.add(googleSansFlex.variable, geistMono.variable);

const preview: Preview = {
  parameters: {
    a11y: { test: "error", config: { rules: [{ id: "target-size", enabled: true }] } },
    controls: { exclude: /^(on[A-Z].*|ref|.+Ref)$/ },
  },
};

export default preview;
