import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { ApiError } from "@/lib/api/api-error";
import { authClient } from "../../helpers/auth-client";
import { getAuthFormErrorMessage, type AuthFormMode } from "../../helpers/auth-error-message";

type AuthRequest = {
  mode: AuthFormMode;
  formData: FormData;
};

function readField(formData: FormData, name: string) {
  const value = formData.get(name);

  if (typeof value === "string") {
    return value;
  }

  return "";
}

async function sendAuthRequest({ mode, formData }: AuthRequest) {
  const email = readField(formData, "email").trim();
  const password = readField(formData, "password");

  let result;

  if (mode === "sign-up") {
    const name = readField(formData, "name").trim();

    result = await authClient.signUp.email({ name, email, password });
  } else {
    result = await authClient.signIn.email({ email, password });
  }

  if (result.error) {
    throw new ApiError(result.error.status, result.error.code ?? null);
  }
}

export function useAuthForm() {
  const [mode, setMode] = useState<AuthFormMode>("sign-in");
  const router = useRouter();
  const queryClient = useQueryClient();

  function handleSignedIn() {
    queryClient.clear();
    router.replace(COLLECTION_ROUTE);
  }

  const authRequest = useMutation({
    mutationFn: sendAuthRequest,
    onSuccess: handleSignedIn,
  });

  const isSubmitting = authRequest.isPending || authRequest.isSuccess;

  let errorMessage = null;

  if (authRequest.error) {
    errorMessage = getAuthFormErrorMessage(authRequest.error, mode);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    authRequest.mutate({ mode, formData: new FormData(event.currentTarget) });
  }

  function handleModeChange() {
    setMode(mode === "sign-in" ? "sign-up" : "sign-in");
    authRequest.reset();
  }

  return { mode, isSubmitting, errorMessage, handleSubmit, handleModeChange };
}
