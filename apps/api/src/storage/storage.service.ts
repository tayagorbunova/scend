import { Injectable } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getStorageConfig } from "./storage-config.ts";

const SIGNED_URL_LIFETIME_SECONDS = 60 * 60 * 2;
const CACHE_CONTROL = "private, max-age=3600";

function getCurrentHourStart() {
  const hourStart = new Date();
  hourStart.setUTCMinutes(0, 0, 0);

  return hourStart;
}

@Injectable()
export class StorageService implements OnApplicationShutdown {
  private readonly config = getStorageConfig();

  private readonly client = new S3Client({
    region: "auto",
    endpoint: this.config.endpoint,
    credentials: {
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
    },
  });

  async saveFile(key: string, body: Buffer, contentType: string) {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.config.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: CACHE_CONTROL,
      }),
    );
  }

  async deleteFile(key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }));
  }

  createSignedReadUrl(key: string) {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({ Bucket: this.config.bucket, Key: key }),
      {
        expiresIn: SIGNED_URL_LIFETIME_SECONDS,
        signingDate: getCurrentHourStart(),
      },
    );
  }

  onApplicationShutdown() {
    this.client.destroy();
  }
}
