import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { appOverlayPlugin } from "./app-overlay-plugin";
import packageJson from "./package.json" with { type: "json" };
import { saveSeedPlugin } from "./save-seed-plugin";

function fromSrc(path: string) {
  return fileURLToPath(new URL(`./src/${path}`, import.meta.url));
}

export default defineConfig({
  plugins: [appOverlayPlugin(), react(), babel({ presets: [reactCompilerPreset()] }), saveSeedPlugin()],
  resolve: {
    dedupe: Object.keys(packageJson.dependencies),
    alias: [
      { find: "@scend/contracts", replacement: fromSrc("contracts/index.ts") },
      { find: "next/link", replacement: fromSrc("shims/next-link.tsx") },
      { find: "next/navigation", replacement: fromSrc("shims/next-navigation.ts") },
      { find: "next/image", replacement: fromSrc("shims/next-image.tsx") },
    ],
  },
  server: {
    port: 3100,
    strictPort: true,
  },
});
