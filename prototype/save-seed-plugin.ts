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

  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSeedRequest(body: unknown): body is SeedRequest {
  return (
    isObject(body) &&
    isObject(body.database) &&
    Array.isArray(body.database.stamps) &&
    Array.isArray(body.database.privateFragrances) &&
    Array.isArray(body.images)
  );
}

async function writeSeed({ database, images }: SeedRequest) {
  for (const image of images) {
    if (!SAFE_ID.test(image.id) || !Object.hasOwn(EXTENSIONS, image.type)) {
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
    // The seed is read only when a browser is seeded, so saving it must not hot-reload the running page:
    // that re-runs the app's context modules and breaks their providers.
    handleHotUpdate({ file }) {
      if (file.startsWith(SEED_DIR)) {
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use("/__prototype/save-seed", (request, response) => {
        if (request.method !== "POST") {
          response.statusCode = 405;
          response.end();
          return;
        }

        if (!request.headers["content-type"]?.startsWith("application/json")) {
          response.statusCode = 415;
          response.end();
          return;
        }

        const fetchSite = request.headers["sec-fetch-site"];

        if (fetchSite !== undefined && fetchSite !== "same-origin") {
          response.statusCode = 403;
          response.end();
          return;
        }

        readJson(request)
          .then(async (body) => {
            if (!isSeedRequest(body)) {
              response.statusCode = 400;
              response.end();
              return;
            }

            await writeSeed(body);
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
