import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Stamp } from "@scend/contracts";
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
    } catch {
      isDeletingRef.current = false;
      setDeleteState({
        status: "error",
        message: "Could not delete this stamp. Please try again.",
      });
      return;
    }

    router.refresh();
  }

  function resetDeleteState() {
    setDeleteState({ status: "idle" });
  }

  return { deleteState, confirmDelete, resetDeleteState };
}
