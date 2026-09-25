import type { CreateStampRequest, Stamp, UpdateStampRequest } from "@scend/contracts";
import { sendApiRequest } from "./send-api-request";

export async function createStamp(stamp: CreateStampRequest): Promise<Stamp> {
  const response = await sendApiRequest("POST", "/stamps", stamp);

  return (await response.json()) as Stamp;
}

export async function updateStamp(id: Stamp["id"], changes: UpdateStampRequest): Promise<Stamp> {
  const response = await sendApiRequest("PATCH", `/stamps/${encodeURIComponent(id)}`, changes);

  return (await response.json()) as Stamp;
}

export async function deleteStamp(id: Stamp["id"]): Promise<void> {
  await sendApiRequest("DELETE", `/stamps/${encodeURIComponent(id)}`);
}
