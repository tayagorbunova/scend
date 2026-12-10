import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROTOTYPE = fileURLToPath(new URL("..", import.meta.url));
const PROTOTYPE_SRC = path.join(PROTOTYPE, "src");
const APP_SRC = path.join(PROTOTYPE, "../apps/web/src");
const MERGED = path.join(PROTOTYPE, ".typecheck");
const APP_ONLY = [path.join(APP_SRC, "app")];

function listSourceFiles(folder) {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name))
    .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)));
}

function toRealPath(line) {
  const match = /^src\/([^(]+)(\(.*)$/.exec(line);

  if (match === null) {
    return line;
  }

  const [, file, rest] = match;
  const root = existsSync(path.join(PROTOTYPE_SRC, file)) ? "prototype/src" : "apps/web/src";

  return `${root}/${file}${rest}`;
}

rmSync(MERGED, { recursive: true, force: true });
cpSync(APP_SRC, path.join(MERGED, "src"), {
  recursive: true,
  filter: (source) => !APP_ONLY.some((folder) => source === folder || source.startsWith(folder + path.sep)),
});
cpSync(PROTOTYPE_SRC, path.join(MERGED, "src"), { recursive: true });

writeFileSync(
  path.join(MERGED, "tsconfig.json"),
  JSON.stringify({
    extends: "../tsconfig.json",
    compilerOptions: {
      rootDirs: [],
      paths: {
        "@/*": ["./src/*"],
        "@scend/contracts": ["./src/contracts/index.ts"],
        "next/link": ["./src/shims/next-link.tsx"],
        "next/navigation": ["./src/shims/next-navigation.ts"],
        "next/image": ["./src/shims/next-image.tsx"],
      },
    },
    files: listSourceFiles(PROTOTYPE_SRC).map((file) => `./src/${file}`),
    include: [],
  }),
);

const result = spawnSync("tsc", ["-p", "tsconfig.json", "--pretty", "false"], {
  cwd: MERGED,
  encoding: "utf8",
  shell: true,
});

process.stdout.write(result.stdout.split("\n").map(toRealPath).join("\n"));
process.stderr.write(result.stderr);
process.exit(result.status ?? 1);
