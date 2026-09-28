import type { Preview } from "@storybook/nextjs-vite";
import { geistMono, googleSansFlex } from "../src/styles/ui-fonts";
import "../src/app/globals.css";

document.documentElement.classList.add(googleSansFlex.variable, geistMono.variable);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
