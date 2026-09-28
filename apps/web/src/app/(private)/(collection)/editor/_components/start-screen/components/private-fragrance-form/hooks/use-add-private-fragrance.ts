import { useRef, useState } from "react";
import type { AddPrivateFragranceRequest, Fragrance } from "@scend/contracts";
import { addPrivateFragrance } from "@/lib/fragrances-api";
import { ApiError } from "@/lib/send-api-request";

type AddState = { status: "idle" } | { status: "adding" } | { status: "error"; message: string };

function getAddErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 400) {
    return "Check the brand and the name, then try again.";
  }

  if (error instanceof ApiError && error.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  return "Could not add your perfume. Please try again.";
}

export function useAddPrivateFragrance(onAdd: (fragrance: Fragrance) => void) {
  const [addState, setAddState] = useState<AddState>({ status: "idle" });

  const isAddingRef = useRef(false);

  async function addFragrance(request: AddPrivateFragranceRequest) {
    if (isAddingRef.current) {
      return;
    }

    isAddingRef.current = true;
    setAddState({ status: "adding" });

    let fragrance: Fragrance;

    try {
      fragrance = await addPrivateFragrance(request);
    } catch (error) {
      isAddingRef.current = false;
      setAddState({ status: "error", message: getAddErrorMessage(error) });
      return;
    }

    onAdd(fragrance);
  }

  return { addState, addFragrance };
}
