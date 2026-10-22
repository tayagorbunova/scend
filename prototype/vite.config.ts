import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

function fromSrc(path: string) {
  return fileURLToPath(new URL(`./src/${path}`, import.meta.url));
}

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  resolve: {
    alias: [
      { find: /^@\//, replacement: fromSrc("") },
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
