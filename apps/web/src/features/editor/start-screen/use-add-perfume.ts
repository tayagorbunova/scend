import type { Perfume } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { addPerfume } from "./perfumes-api";

const CHECK_FIELDS_MESSAGE = "Check the brand and the name, then try again.";

const ADD_ERROR_MESSAGES = {
  INVALID_REQUEST: CHECK_FIELDS_MESSAGE,
  NEEDS_LETTER_OR_NUMBER: CHECK_FIELDS_MESSAGE,
};

export function getAddPerfumeErrorMessage(error: Error) {
  return getApiErrorMessage(
    error,
    ADD_ERROR_MESSAGES,
    "Could not add your perfume. Please try again.",
  );
}

export function useAddPerfume(onAdd: (perfume: Perfume) => void) {
  return useMutation({ mutationFn: addPerfume, onSuccess: onAdd });
}
