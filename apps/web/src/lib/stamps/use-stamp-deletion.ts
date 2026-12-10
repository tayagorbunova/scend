import type { Stamp } from "@scend/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { usePanelHref } from "@/lib/panel/use-panel";
import { removeStamp } from "./remove-stamp";

export type StampDeletion = {
  isLocked: boolean;
  isDeleting: boolean;
  error: Error | null;
  deleteStamp: () => void;
  clearError: () => void;
};

export function useStampDeletion(id: Stamp["id"]): StampDeletion {
  const router = useRouter();
  const navigate = useNavigate();
  const panelHref = usePanelHref();
  const queryClient = useQueryClient();

  function handleDeleted() {
    navigate(panelHref(null));
    router.refresh();
  }

  const deletion = useMutation({
    mutationFn: () => removeStamp(queryClient, id),
    onSuccess: handleDeleted,
  });
  const isLocked = deletion.isPending || deletion.isSuccess;

  function deleteStamp() {
    if (!isLocked) {
      deletion.mutate();
    }
  }

  return {
    isLocked,
    isDeleting: isLocked,
    error: deletion.error,
    deleteStamp,
    clearError: deletion.reset,
  };
}
