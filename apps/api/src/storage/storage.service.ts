import { Inject, Injectable } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { CONFIG, type Config } from "../config/config.ts";

const SIGNED_URL_LIFETIME_SECONDS = 2 * 60 * 60;
const CACHE_CONTROL = "private, max-age=3600";
const TIME_LIMIT_MS = 30_000;

function getCurrentHourStart() {
  const hourStart = new Date();
  hourStart.setUTCMinutes(0, 0, 0);

  return hourStart;
}

@Injectable()
export class StorageService implements OnApplicationShutdown {
  private readonly bucket: string;

  private readonly client: S3Client;

  constructor(@Inject(CONFIG) config: Pick<Config, "storage">) {
    this.bucket = config.storage.bucket;
    this.client = new S3Client({
      region: "auto",
      endpoint: config.storage.endpoint,
      credentials: {
        accessKeyId: config.storage.accessKeyId,
        secretAccessKey: config.storage.secretAccessKey,
      },
      requestHandler: { requestTimeout: TIME_LIMIT_MS, throwOnRequestTimeout: true },
    });
  }

  async saveFile(key: string, body: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: CACHE_CONTROL,
      }),
    );
  }

  async deleteFile(key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }

  createSignedReadUrl(key: string) {
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: key }), {
      expiresIn: SIGNED_URL_LIFETIME_SECONDS,
      signingDate: getCurrentHourStart(),
    });
  }

  onApplicationShutdown() {
    this.client.destroy();
  }
}
