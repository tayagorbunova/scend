import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/api-error";
import { authClient } from "../../helpers/auth-client";
import { getSignOutErrorMessage } from "../../helpers/auth-error-message";
import { LOGIN_ROUTE } from "@/lib/routes";

async function signOut() {
  const result = await authClient.signOut();

  if (result.error) {
    throw new ApiError(result.error.status, result.error.code ?? null);
  }
}

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  function handleSignedOut() {
    queryClient.clear();
    router.replace(LOGIN_ROUTE);
  }

  const signOutRequest = useMutation({
    mutationFn: signOut,
    onSuccess: handleSignedOut,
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
