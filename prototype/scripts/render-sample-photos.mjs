import { readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// sharp is already installed for the API; borrowing it keeps it out of the prototype's dependencies.
const require = createRequire(new URL("../../apps/api/package.json", import.meta.url));
const sharp = require("sharp");

const SOURCE_DIR = new URL("../sample-photos/source/", import.meta.url);
const OUTPUT_DIR = new URL("../sample-photos/", import.meta.url);

for (const fileName of await readdir(SOURCE_DIR)) {
  if (!fileName.endsWith(".svg")) {
    continue;
  }

  const input = fileURLToPath(new URL(fileName, SOURCE_DIR));
  const output = fileURLToPath(new URL(fileName.replace(/\.svg$/, ".png"), OUTPUT_DIR));

  await sharp(input).png().toFile(output);
  console.log(`Rendered ${output}`);
}
