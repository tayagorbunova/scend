import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

export const PROTOTYPE_SRC = fileURLToPath(new URL("./src", import.meta.url));
export const APP_SRC = fileURLToPath(new URL("../apps/web/src", import.meta.url));

const ROOTS = [PROTOTYPE_SRC, APP_SRC];
const SUFFIXES = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function isFile(file: string) {
  return statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
}

function findRoot(file: string) {
  return ROOTS.find((root) => file.startsWith(root + path.sep));
}

function toSharedPath(source: string, importer: string | undefined) {
  if (source.startsWith("@/")) {
    return source.slice(2);
  }

  if (!source.startsWith(".") || importer === undefined) {
    return null;
  }

  const importerFile = importer.split("?")[0];
  const root = findRoot(importerFile);

  if (root === undefined) {
    return null;
  }

  const target = path.resolve(path.dirname(importerFile), source);

  return findRoot(target) === root ? path.relative(root, target) : null;
}

function findFile(sharedPath: string) {
  for (const root of ROOTS) {
    for (const suffix of SUFFIXES) {
      const file = path.join(root, sharedPath + suffix);

      if (isFile(file)) {
        return file;
      }
    }
  }

  return null;
}

export function appOverlayPlugin(): Plugin {
  return {
    name: "scend-app-overlay",
    enforce: "pre",
    resolveId(id, importer) {
      const queryStart = id.indexOf("?");
      const source = queryStart === -1 ? id : id.slice(0, queryStart);
      const query = queryStart === -1 ? "" : id.slice(queryStart);
      const sharedPath = toSharedPath(source, importer);

      if (sharedPath === null) {
        return null;
      }

      const file = findFile(sharedPath);

      return file === null ? null : file + query;
    },
  };
}
