import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-error";
import { authClient } from "../auth-client";
import { getSignOutErrorMessage } from "../auth-error-message";
import { LOGIN_ROUTE } from "@/lib/routes";

async function signOut() {
  const result = await authClient.signOut();

  if (result.error) {
    throw new ApiError(result.error.status);
  }
}

export function useSignOut() {
  const router = useRouter();

  const signOutRequest = useMutation({
    mutationFn: signOut,
    onSuccess: () => router.replace(LOGIN_ROUTE),
  });

  const isPending = signOutRequest.isPending || signOutRequest.isSuccess;

  let errorMessage = null;

  if (signOutRequest.error) {
    errorMessage = getSignOutErrorMessage(signOutRequest.error);
  }

  function handleSignOut() {
    if (isPending) {
      return;
    }

    signOutRequest.mutate();
  }

  return { isPending, errorMessage, handleSignOut };
}
