import { mkdir, rm, writeFile } from "node:fs/promises";
import type { IncomingMessage } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

type SeedImage = {
  id: string;
  type: string;
  base64: string;
};

type SeedRequest = {
  database: unknown;
  images: SeedImage[];
};

const SEED_DIR = fileURLToPath(new URL("./src/fake-api/seed/", import.meta.url));
const IMAGE_DIR = join(SEED_DIR, "images");
const SAFE_ID = /^[\w-]+$/;
const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
};

async function readJson(request: IncomingMessage) {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(chunk as Buffer);
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as SeedRequest;
}

async function writeSeed({ database, images }: SeedRequest) {
  for (const image of images) {
    if (!SAFE_ID.test(image.id) || !EXTENSIONS[image.type]) {
      throw new Error(`Refusing to write image ${image.id} of type ${image.type}`);
    }
  }

  await rm(IMAGE_DIR, { recursive: true, force: true });
  await mkdir(IMAGE_DIR, { recursive: true });
  await writeFile(join(IMAGE_DIR, ".gitkeep"), "");

  for (const image of images) {
    const fileName = `${image.id}.${EXTENSIONS[image.type]}`;

    await writeFile(join(IMAGE_DIR, fileName), Buffer.from(image.base64, "base64"));
  }

  await writeFile(join(SEED_DIR, "seed.json"), `${JSON.stringify(database, null, 2)}\n`);
}

export function saveSeedPlugin(): Plugin {
  return {
    name: "scend-prototype-save-seed",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__prototype/save-seed", (request, response) => {
        if (request.method !== "POST") {
          response.statusCode = 405;
          response.end();
          return;
        }

        readJson(request)
          .then(writeSeed)
          .then(() => {
            response.statusCode = 204;
            response.end();
          })
          .catch((error: unknown) => {
            server.config.logger.error(String(error));
            response.statusCode = 500;
            response.end(String(error));
          });
      });
    },
  };
}
