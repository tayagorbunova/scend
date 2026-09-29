import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Stamp } from "@scend/contracts";
import { ApiError } from "@/lib/send-api-request";
import { deleteStamp } from "@/lib/stamps-api";

type DeleteState =
  { status: "idle" } | { status: "pending" } | { status: "error"; message: string };

export function useDeleteStamp(id: Stamp["id"]) {
  const router = useRouter();

  const [deleteState, setDeleteState] = useState<DeleteState>({ status: "idle" });

  const isDeletingRef = useRef(false);

  async function confirmDelete() {
    if (isDeletingRef.current) {
      return;
    }

    isDeletingRef.current = true;
    setDeleteState({ status: "pending" });

    try {
      await deleteStamp(id);
    } catch (error) {
      const isAlreadyDeleted = error instanceof ApiError && error.status === 404;

      if (!isAlreadyDeleted) {
        isDeletingRef.current = false;
        setDeleteState({
          status: "error",
          message: "Could not delete this stamp. Please try again.",
        });
        return;
      }
    }

    router.push("/collection");
    router.refresh();
  }

  function clearDeleteError() {
    setDeleteState((state) => {
      if (state.status === "error") {
        return { status: "idle" };
      }

      return state;
    });
  }

  return { deleteState, confirmDelete, clearDeleteError };
}
