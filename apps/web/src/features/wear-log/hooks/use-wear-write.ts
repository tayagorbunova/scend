import type { Wear, WriteWearRequest } from "@scend/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { isNotFoundError } from "@/lib/api/api-error";
import { wearQuery } from "../helpers/wear-query";
import { deleteWear, postWear, putWear } from "../helpers/wears-api";
import { wearsQuery } from "../helpers/wears-query";
import type { WearFormWrite } from "../types/wear-form-write";

type WearWrite =
  | { kind: "post"; request: WriteWearRequest }
  | { kind: "save"; id: Wear["id"]; request: WriteWearRequest }
  | { kind: "delete"; id: Wear["id"] };

const SAVE_MESSAGES = {
  WEAR_STAMP_UNAVAILABLE: "One of these fragrances isn't in your collection any more.",
  WEAR_NOT_FOUND: "This wear can't be found any more.",
};

const SAVE_FALLBACK = "Couldn't save this wear. Check your connection and try again.";

const DELETE_FALLBACK = "Couldn't delete this wear. Try again.";

async function deleteIfPresent(id: Wear["id"]) {
  try {
    await deleteWear(id);
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error;
    }
  }
}

async function writeWear(write: WearWrite): Promise<Wear | null> {
  switch (write.kind) {
    case "post":
      return postWear(write.request);
    case "save":
      return putWear(write.id, write.request);
    case "delete":
      await deleteIfPresent(write.id);
      return null;
  }
}

export function useWearWrite() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: writeWear,
    onSuccess: async (wear, write) => {
      if (write.kind === "save" && wear) {
        queryClient.setQueryData(wearQuery(write.id).queryKey, wear);
      }

      if (write.kind === "delete") {
        await queryClient.invalidateQueries({
          queryKey: wearQuery(write.id).queryKey,
          refetchType: "none",
        });
      }

      await queryClient.invalidateQueries({ queryKey: wearsQuery().queryKey });
    },
  });
  let formWrite: WearFormWrite = { status: "idle" };

  if (mutation.isPending || mutation.isSuccess) {
    formWrite = {
      status: "pending",
      kind: mutation.variables.kind === "delete" ? "delete" : "save",
    };
  }

  if (mutation.isError) {
    const isDelete = mutation.variables.kind === "delete";

    formWrite = {
      status: "error",
      kind: isDelete ? "delete" : "save",
      message: isDelete
        ? getApiErrorMessage(mutation.error, {}, DELETE_FALLBACK)
        : getApiErrorMessage(mutation.error, SAVE_MESSAGES, SAVE_FALLBACK),
    };
  }

  return { write: formWrite, mutate: mutation.mutate, reset: mutation.reset };
}
