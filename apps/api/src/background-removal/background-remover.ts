import { Inject, Injectable, Logger } from "@nestjs/common";
import { CONFIG, type Config } from "../config/config.ts";

export type PreparedPhoto = {
  data: Buffer;
  type: "image/jpeg" | "image/png";
};

export type BackgroundRemovalResult =
  | { status: "removed"; cutout: Buffer; uncertaintyScore: number | null }
  | { status: "too_slow" }
  | { status: "unavailable" }
  | { status: "rejected" };

type AttemptResult = BackgroundRemovalResult | { status: "temporary_failure" };

const PHOTOROOM_URL = "https://sdk.photoroom.com/v1/segment";
const TIME_LIMIT_MS = 30_000;
const RETRY_DELAY_MS = 1_000;
const RATE_LIMITED_STATUS = 429;
const FIRST_SERVER_ERROR_STATUS = 500;
const ACCOUNT_ERROR_STATUSES = new Set([401, 402, 403]);
const FILE_NAMES: Record<PreparedPhoto["type"], string> = {
  "image/jpeg": "photo.jpg",
  "image/png": "photo.png",
};

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function createPhotoroomForm(photo: PreparedPhoto) {
  const form = new FormData();
  const file = new Blob([new Uint8Array(photo.data)], { type: photo.type });

  form.append("image_file", file, FILE_NAMES[photo.type]);
  form.append("format", "webp");
  form.append("crop", "true");

  return form;
}

function readUncertaintyScore(headers: Headers) {
  const score = Number.parseFloat(headers.get("x-uncertainty-score") ?? "");

  if (Number.isNaN(score) || score < 0) {
    return null;
  }

  return score;
}

function getFailedAttemptResult(status: number): AttemptResult {
  if (status === RATE_LIMITED_STATUS || status >= FIRST_SERVER_ERROR_STATUS) {
    return { status: "temporary_failure" };
  }

  if (ACCOUNT_ERROR_STATUSES.has(status)) {
    return { status: "unavailable" };
  }

  return { status: "rejected" };
}

@Injectable()
export class BackgroundRemover {
  private readonly logger = new Logger(BackgroundRemover.name);

  private readonly apiKey: string;

  constructor(@Inject(CONFIG) config: Pick<Config, "photoroom">) {
    this.apiKey = config.photoroom.apiKey;
  }

  async removeBackground(photo: PreparedPhoto): Promise<BackgroundRemovalResult> {
    const controller = new AbortController();
    const timeLimit = setTimeout(() => controller.abort(), TIME_LIMIT_MS);

    try {
      const firstAttempt = await this.requestCutout(photo, controller.signal);

      if (firstAttempt.status !== "temporary_failure") {
        return firstAttempt;
      }

      await wait(RETRY_DELAY_MS);
      const retry = await this.requestCutout(photo, controller.signal);

      if (retry.status === "temporary_failure") {
        return { status: "unavailable" };
      }

      return retry;
    } finally {
      clearTimeout(timeLimit);
    }
  }

  private async requestCutout(photo: PreparedPhoto, signal: AbortSignal): Promise<AttemptResult> {
    try {
      const response = await fetch(PHOTOROOM_URL, {
        method: "POST",
        headers: { "x-api-key": this.apiKey },
        body: createPhotoroomForm(photo),
        signal,
      });

      if (response.ok) {
        return {
          status: "removed",
          cutout: Buffer.from(await response.arrayBuffer()),
          uncertaintyScore: readUncertaintyScore(response.headers),
        };
      }

      this.logger.warn(`Photoroom answered ${response.status}: ${await response.text()}`);

      return getFailedAttemptResult(response.status);
    } catch (error) {
      if (signal.aborted) {
        this.logger.warn(`Photoroom took longer than ${TIME_LIMIT_MS / 1000} seconds`);

        return { status: "too_slow" };
      }

      this.logger.warn(`The Photoroom request failed: ${String(error)}`);

      return { status: "temporary_failure" };
    }
  }
}
