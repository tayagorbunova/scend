import type { AddFragranceResult } from "@scend/contracts";
import { useMutation } from "@tanstack/react-query";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { addFragrance } from "./fragrances-api";

const CHECK_FIELDS_MESSAGE = "Check the brand and the name, then try again.";

const ADD_ERROR_MESSAGES = {
  INVALID_REQUEST: CHECK_FIELDS_MESSAGE,
  NEEDS_LETTER_OR_NUMBER: CHECK_FIELDS_MESSAGE,
};

export function getAddFragranceErrorMessage(error: Error) {
  return getApiErrorMessage(
    error,
    ADD_ERROR_MESSAGES,
    "Could not add your fragrance. Please try again.",
  );
}

export function useAddFragrance(onAdd: (result: AddFragranceResult) => void) {
  return useMutation({ mutationFn: addFragrance, onSuccess: onAdd });
}
